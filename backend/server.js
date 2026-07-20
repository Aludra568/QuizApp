const express = require('express');
const cors = require('cors');
const db = require('./db');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = 5050;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/api/quizzes', async (req, res) => {
	const authorEmail = req.query.email;
	try {
		let queryText = `
			SELECT q.id, q.title, q.description, q.category, u.name as author_name, q.created_at, COUNT(quest.id)::int as questions_count
			FROM quizzes q
			LEFT JOIN users u ON q.author_id = u.id
			LEFT JOIN questions quest ON q.id = quest.quiz_id
		`;
		const queryParams = [];
		
		if (authorEmail) {
			queryText += ' WHERE u.email = $1';
			queryParams.push(authorEmail);
		}
		queryText += ` 
			GROUP BY q.id, q.title, q.description, q.category, u.name, q.created_at 
			ORDER BY q.created_at DESC
		`;
		const result = await db.query(queryText, queryParams);
		res.json(result.rows);
	} catch (err) {
		res.status(500).json({ error: 'Ошибка сервера при получении квизов' });
	}
});

app.get('/api/quizzes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const quizRes = await db.query('SELECT title FROM quizzes WHERE id = $1', [id]);
        if (quizRes.rows.length === 0) {
            return res.status(404).json({ error: 'Квиз не найден' });
        }

        const questionsRes = await db.query(`
            SELECT id, question_text, question_type, time_limit, points, image_data 
            FROM questions 
            WHERE quiz_id = $1 
            ORDER BY order_number ASC
        `, [id]);

        const questions = [];
        for (const q of questionsRes.rows) {
            const answersRes = await db.query(`
                SELECT id, answer_text, is_correct 
                FROM answer_options 
                WHERE question_id = $1 
                ORDER BY order_number ASC
            `, [q.id]);

            questions.push({
                ...q,
                answers: answersRes.rows
            });
        }

        res.json({
            title: quizRes.rows[0].title,
            questions: questions
        });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.post('/api/quizzes', async (req, res) => {
	const { title, description, category, author_email, author_name, questions } = req.body;
	const client = await db.pool.connect();

	try {
		await client.query('BEGIN');
		
		let authorId = 1;
		if (author_email) {
			const userRes = await client.query('SELECT id FROM users WHERE email = $1', [author_email]);
			if (userRes.rows.length > 0) {
				authorId = userRes.rows[0].id;
			} else {
				const fallbackName = author_name || author_email.split('@')[0] || 'Пользователь';
				const newUserRes = await client.query(
				    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id', 
				    [fallbackName, author_email, 'auto_generated_empty_hash', 'user']
				);
				authorId = newUserRes.rows[0].id;
			}
			
		}		
		
		const quizResult = await client.query(`
			INSERT INTO quizzes (title, description, author_id, category)
			VALUES ($1, $2, $3, $4)
			RETURNING id;
			`, [title, description, authorId, category]);
    
		const newQuizId = quizResult.rows[0].id;

		for (let i = 0; i < questions.length; i++) {
			const question = questions[i];
			const questionResult = await client.query(`
			    INSERT INTO questions (quiz_id, question_text, question_type, time_limit, points, order_number, image_data)
			    VALUES ($1, $2, $3, $4, $5, $6, $7)
			    RETURNING id;
			    `, [newQuizId, 
			        question.question_text, 
			        question.question_type, 
			        question.time_limit || 30, 
			        question.points || 10, 
			        i + 1, 
			        question.image_data]);
					
			const newQuestionId = questionResult.rows[0].id;

			for (let j = 0; j < question.answers.length; j++) {
				const answer = question.answers[j];
				await client.query(`
					INSERT INTO answer_options (question_id, answer_text, is_correct, order_number)
					VALUES ($1, $2, $3, $4);
					`, [newQuestionId, answer.answer_text, answer.is_correct, j + 1]);
			}
		}

		await client.query('COMMIT');
		res.status(201).json({ message: 'Квиз успешно создан!', quizId: newQuizId });

	} catch (err) {
		await client.query('ROLLBACK');
		res.status(500).json({ error: 'Не удалось сохранить квиз в базу' });
	} finally {
		client.release();
	}
});

app.post('/api/auth/login', async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		return res.status(400).json({ error: 'Заполните все поля' });
	}

	try {
		const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
		
		if (userCheck.rows.length > 0) {
			const user = userCheck.rows[0];
			
			if (user.password_hash === password) {
				return res.json({ 
					id: user.id, 
					name: user.name, 
					email: user.email,
					isNewUser: false 
				});
			} else {
				return res.status(401).json({ error: 'Неверный пароль для этого аккаунта' });
			}
		} else {
			const fallbackName = email.split('@')[0] || 'Пользователь';
			
			const newUserRes = await db.query(
				'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email', 
				[fallbackName, email, password, 'user']
			);
			
			return res.status(201).json({ 
				id: newUserRes.rows[0].id, 
				name: newUserRes.rows[0].name, 
				email: newUserRes.rows[0].email,
				isNewUser: true 
			});
		}
	} catch (err) {
		res.status(500).json({ error: 'Ошибка сервера при обработке входа' });
	}
});

app.get('/api/results', async (req, res) => {
	const { email } = req.query;
	if (!email) {
		return res.status(400).json({ error: 'Email обязателен' });
	}

	try {
		const result = await db.query(`
			SELECT 
				r.id, 
				r.quiz_title, 
				r.score, 
				r.place, 
				r.played_at
			FROM game_results r
			JOIN users u ON r.user_id = u.id
			WHERE u.email = $1
			ORDER BY r.played_at DESC
		`, [email]);
		
		res.json(result.rows);
	} catch (err) {
		res.status(500).json({ error: 'Ошибка сервера при получении истории' });
	}
});

app.post('/api/results', async (req, res) => {
	const { email, quiz_title, score, place } = req.body;

	try {
		const userRes = await db.query('SELECT id FROM users WHERE email = $1', [email]);
		if (userRes.rows.length === 0) {
			return res.status(404).json({ error: 'Пользователь с такой почтой не найден' });
		}
		const userId = userRes.rows[0].id;

		await db.query(`
			INSERT INTO game_results (user_id, quiz_title, score, place)
			VALUES ($1, $2, $3, $4)
		`, [userId, quiz_title, score, place]);

		res.status(201).json({ message: 'Результат успешно сохранен!' });
	} catch (err) {
		res.status(500).json({ error: 'Ошибка сервера при сохранении результата' });
	}
});

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    },
	maxHttpBufferSize: 1e8
});


const activeRooms = {};

io.on('connection', (socket) => {
    socket.on('create_room', ({ roomCode, nickname }) => {
        socket.join(roomCode);
        activeRooms[roomCode] = {
            hostId: socket.id,
            questions: [],
            currentQuestionIndex: 0,
            answersSubmitted: new Set(),
            players: [{ id: socket.id, name: nickname, color: '#7B2CBF', score: 0, isMe: false }]
        };
        socket.emit('players_updated', activeRooms[roomCode].players);
    });

    socket.on('join_room', ({ roomCode, nickname }) => {
        const room = activeRooms[roomCode];
        if (!room) {
            socket.emit('error_message', 'Комната не найдена!');
            return;
        }

        const colors = ['#2a9d8f', '#f4a261', '#e76f51', '#3a86c8', '#e63946'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        const newPlayer = {
            id: socket.id,
            name: nickname,
            color: randomColor,
            score: 0,
            isMe: false
        };

        room.players.push(newPlayer);
        socket.join(roomCode);
        io.to(roomCode).emit('players_updated', room.players);
    });

    socket.on('start_quiz_trigger', ({ roomCode, questions }) => {
        const room = activeRooms[roomCode];
        if (room && room.hostId === socket.id) {
            room.questions = questions;
            room.currentQuestionIndex = 0;
            room.answersSubmitted.clear();
            room.players.forEach(p => p.score = 0);
            
            io.to(roomCode).emit('game_started_by_host', { questions });
        }
    });

    socket.on('submit_answer', ({ roomCode, scoreToAdd }) => {
        const room = activeRooms[roomCode];
        if (!room) return;

        const player = room.players.find(p => p.id === socket.id);
        if (player) {
            player.score += scoreToAdd;
        }

        room.answersSubmitted.add(socket.id);

        io.to(roomCode).emit('sync_progress', {
            answeredCount: room.answersSubmitted.size,
            totalPlayers: room.players.length
        });

        if (room.answersSubmitted.size === room.players.length) {
            room.answersSubmitted.clear();
			setTimeout(() => {
				if (room.currentQuestionIndex < room.questions.length - 1) {
					room.currentQuestionIndex++;
					io.to(roomCode).emit('next_question', { 
						currentQuestionIndex: room.currentQuestionIndex 
					});
				} else {
					const sortedLeaderboard = [...room.players].sort((a, b) => b.score - a.score);
					io.to(roomCode).emit('game_over', { leaderboard: sortedLeaderboard });
				}
			}, 1000);
        }
    });

    socket.on('disconnect', () => {
        for (const roomCode in activeRooms) {
            const room = activeRooms[roomCode];
            const playerIndex = room.players.findIndex(p => p.id === socket.id);
            
            if (playerIndex !== -1) {
                room.players.splice(playerIndex, 1);
                io.to(roomCode).emit('players_updated', room.players);
                
                if (room.hostId === socket.id) {
                    io.to(roomCode).emit('error_message', 'Организатор покинул игру.');
                    delete activeRooms[roomCode];
                }
                break;
            }
        }
    });
});


server.listen(PORT, () => {
    console.log(`Сервер запущен`);
});
