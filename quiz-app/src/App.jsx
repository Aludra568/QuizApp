import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import LoginScreen from './components/LoginScreen';
import DashboardScreen from './components/DashboardScreen';
import CreateQuizScreen from './components/CreateQuizScreen';
import LobbyScreen from './components/LobbyScreen';
import QuestionScreen from './components/QuestionScreen';
import LeaderboardScreen from './components/LeaderboardScreen';

const socket = io('http://localhost:5050');

function App() {
	const [playerHistory, setPlayerHistory] = useState([]);
	const [activeQuizTitle, setActiveQuizTitle] = useState('');
	const [currentScreen, setCurrentScreen] = useState('LOGIN');
	const [isRegistered, setIsRegistered] = useState(0);
	const [userNickname, setUserNickname] = useState('');
	const [userEmail, setUserEmail] = useState('');
	const [userScore, setUserScore] = useState(0);
	const [myQuizzes, setMyQuizzes] = useState([]);
	const [activeQuestions, setActiveQuestions] = useState([]);
	
	const [roomCode, setRoomCode] = useState('');
	const [socketPlayers, setSocketPlayers] = useState([]);
	
	const [leaderboardPlayers, setLeaderboardPlayers] = useState([]);
	
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [hasAnsweredCurrent, setHasAnsweredCurrent] = useState(false);
	const [syncProgress, setSyncProgress] = useState({ answeredCount: 0, totalPlayers: 0 });
	
	const [isRoomHost, setIsRoomHost] = useState(false);
	
	const currentData = useRef({});
	currentData.current = { socketPlayers, isRegistered, userEmail, activeQuizTitle };
	
	useEffect(() => {
		socket.on('players_updated', (players) => {
			const markedPlayers = players.map(p => ({
				...p,
				isMe: p.id === socket.id
			}));
			setSocketPlayers(markedPlayers);
		});
	
		socket.on('game_started_by_host', ({ questions }) => {
			setActiveQuestions(questions);
			setCurrentQuestionIndex(0);
			setHasAnsweredCurrent(false);
			setSyncProgress({ answeredCount: 0, totalPlayers: currentData.current.socketPlayers.length });
			setCurrentScreen('QUESTION');
		});
		
		socket.on('sync_progress', (progress) => {
			setSyncProgress(progress);
		});
				
		socket.on('next_question', ({ currentQuestionIndex }) => {
			setCurrentQuestionIndex(currentQuestionIndex);
			setHasAnsweredCurrent(false);
			
			setSyncProgress(prev => ({
			    answeredCount: 0,
			    totalPlayers: prev.totalPlayers || currentData.current.socketPlayers.length
			}));
		});
		
		socket.on('game_over', ({ leaderboard }) => {
		    setLeaderboardPlayers(leaderboard);
		            
		    const myFinalData = leaderboard.find(p => p.id === socket.id);
		    const finalScore = myFinalData ? myFinalData.score : 0;
		    setUserScore(finalScore);
		
		    const myRank = leaderboard.findIndex(p => p.id === socket.id) + 1;
		
		    if (currentData.current.isRegistered && currentData.current.userEmail) {
		        saveResultToDB(myRank, finalScore, currentData.current.userEmail, currentData.current.activeQuizTitle);
		    }
		
		    setCurrentScreen('LEADERBOARD');
		});
	
		socket.on('error_message', (msg) => {
			alert(msg);
			setCurrentScreen('LOGIN');
		});
	
		return () => {
			socket.off('players_updated');
			socket.off('game_started_by_host');
			socket.off('sync_progress');
			socket.off('next_question');
			socket.off('game_over');
			socket.off('error_message');
		};
	}, []);
	
	const saveResultToDB = async (rank, score, email, title) => {
	    const currentEmail = email || userEmail;
	    const currentTitle = title || activeQuizTitle || 'Быстрый квиз';
	    
	    if (!currentEmail) return;
	    try {
	        const response = await fetch('http://localhost:5050/api/results', {
	            method: 'POST',
	            headers: { 'Content-Type': 'application/json' },
	            body: JSON.stringify({
	                email: currentEmail,
	                quiz_title: currentTitle,
	                score: score,
	                place: rank 
	            })
	        });
	        if (!response.ok) throw new Error("Сервер не сохранил результат");
	        fetchHistory(currentEmail); 
	    } catch (err) {
	        console.error("Ошибка сохранения результатов в БД:", err);
	    }
	};
	
	const fetchQuizzes = async (email) => {
		const currentEmail = email || userEmail;
		if (!currentEmail) return;
	    try {
			const response = await fetch(`http://localhost:5050/api/quizzes?email=${encodeURIComponent(currentEmail)}`);
			if (!response.ok) throw new Error("Ошибка при запросе к бэкенду");
			const data = await response.json();
	      
			const formatted = data.map(q => ({
				id: q.id,
				title: q.title,
				date: `Создан: ${new Date(q.created_at).toLocaleDateString()}`,
				questionsCount: q.questions_count || 0
			}));
			setMyQuizzes(formatted);
	    } catch (err) {
			console.error("Не удалось подгрузить квизы:", err);
	    }
	};
	
	const fetchHistory = async (email) => {
		const currentEmail = email || userEmail;
		if (!currentEmail) return;
		try {
			const response = await fetch(`http://localhost:5050/api/results?email=${encodeURIComponent(currentEmail)}`);
			if (!response.ok) throw new Error("Ошибка при получении истории игр");
			const data = await response.json();
			setPlayerHistory(data);
		} catch (err) {
			console.error("Не удалось загрузить историю:", err);
		}
	};
	
	const handleGuestLogin = (code, name) => {
	    setIsRegistered(false);
	    setUserNickname(name);
		setUserEmail('');
		setRoomCode(code);
		setIsRoomHost(false);
		socket.emit('join_room', { roomCode: code, nickname: name });
	    setCurrentScreen('LOBBY');
	  };
	
	const handleAuthLogin = async (email, password) => {
		try {
			const response = await fetch('http://localhost:5050/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, password })
			});
	
			const data = await response.json();
	
			if (!response.ok) {
				throw new Error(data.error || 'Ошибка авторизации');
			}
	
			setIsRegistered(true);
			setUserEmail(data.email);
			setUserNickname(data.name);
			
			fetchQuizzes(data.email);
			fetchHistory(data.email);
			
			setCurrentScreen('DASHBOARD');

			if (data.isNewUser) {
				alert(`Рады знакомству! Создан новый аккаунт. Ваше имя в системе: ${data.name}`);
			}
	
		} catch (err) {
			alert(err.message);
		}
	};
	  
	const handleSaveQuiz = async (newQuiz) => {
	    const formattedQuestions = newQuiz.questions.map(q => ({
	        question_text: q.question_text,
	        question_type: q.question_type || 'single',
	        time_limit: q.time_limit,
	        points: q.points || 10,
	        image_data: q.image || null,
	        answers: q.answers.map(a => ({
	            answer_text: a.answer_text,
	            is_correct: a.is_correct
	        }))
	    }));
	    try {
	        const response = await fetch('http://localhost:5050/api/quizzes', {
	            method: 'POST',
	            headers: { 'Content-Type': 'application/json' },
	            body: JSON.stringify({
	                title: newQuiz.title,
	                description: newQuiz.description,
	                category: newQuiz.category,
	                author_email: userEmail,
	                author_name: userNickname,
	                questions: formattedQuestions
	            })
	        });
	
	        if (!response.ok) throw new Error("Сервер отклонил сохранение");  
	        alert("Квиз успешно сохранен в базу!");
	        fetchQuizzes(userEmail);
	        setCurrentScreen('DASHBOARD');
	    } catch (err) {
	        alert("Не удалось сохранить квиз на бэкенде: " + err.message);
	    }
	};
	
	const handleStartQuiz = async (quizId) => {
		if (!quizId) return;
	    try {
			const response = await fetch(`http://localhost:5050/api/quizzes/${quizId}`);
			if (!response.ok) throw new Error("Ошибка при получении деталей квиза");
			const data = await response.json();
	
			if (!data.questions || data.questions.length === 0) {
				alert("В этом тесте нет вопросов!");
				return;
			}
	
			setActiveQuestions(data.questions);
			setActiveQuizTitle(data.title);
			const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
			setRoomCode(generatedCode);
			setIsRoomHost(true);
			socket.emit('create_room', { roomCode: generatedCode, nickname: userNickname || 'Организатор' });
			setCurrentScreen('LOBBY');
	    } catch (err) {
			alert("Не удалось запустить квиз: " + err.message);
	    }
	};
	
	const handleJoinLobbyFromDashboard = (code) => {
	    if (!code || !code.trim()) {
	        alert('Пожалуйста, введите код комнаты в поле ввода!');
	        return;
	    }
	
	    setIsRoomHost(false);
	    setRoomCode(code);
	    
	    socket.emit('join_room', { roomCode: code, nickname: userNickname || 'Пользователь' });
	    
	    setCurrentScreen('LOBBY');
	};
	
	const handleHostLaunchGame = () => {
			socket.emit('start_quiz_trigger', { roomCode, questions: activeQuestions});
		};
	  
	const handleAnswerSubmit = (pointsEarned) => {
		if (roomCode) {
			setHasAnsweredCurrent(true);
			socket.emit('submit_answer', { roomCode, scoreToAdd: pointsEarned });
		} else {
			setUserScore(prev => prev + pointsEarned);
			if (currentQuestionIndex < activeQuestions.length - 1) {
				setCurrentQuestionIndex(prev => prev + 1);
			} else {
				const finalSoloScore = userScore + pointsEarned;
				setUserScore(finalSoloScore);
				if (isRegistered && userEmail) {
				    saveResultToDB(1, finalSoloScore, userEmail, activeQuizTitle);
				}
				setLeaderboardPlayers([{ id: 'solo', name: userNickname, score: finalSoloScore }]);
				setCurrentScreen('LEADERBOARD');
			}
		}
	};

  return (
		<div className="app-container">
			{currentScreen === 'LOGIN' && (<LoginScreen onGuestLogin={handleGuestLogin} onAuthLogin={handleAuthLogin} />)}
			{currentScreen === 'DASHBOARD' && (<DashboardScreen nickname={userNickname}
																createdQuizzes={myQuizzes}
																playerHistory={playerHistory}
																onCreateQuiz={() => setCurrentScreen('CREATE_QUIZ')}
																onStartQuiz={handleStartQuiz} 
																onJoinLobby={handleJoinLobbyFromDashboard}
																onLogout={() => setCurrentScreen('LOGIN')} />)}
			{currentScreen === 'CREATE_QUIZ' && (<CreateQuizScreen onSave={handleSaveQuiz} 
																	onCancel={() => setCurrentScreen('DASHBOARD')} />)}
			{currentScreen === 'LOBBY' && (<LobbyScreen isHost={isRoomHost} 
														nickname={userNickname}
														roomCode={roomCode}
														players={socketPlayers}
														onNext={handleHostLaunchGame}/>)}
			{currentScreen === 'QUESTION' && (<QuestionScreen questions={activeQuestions}
																currentQuestionIndex={currentQuestionIndex}
																hasAnswered={hasAnsweredCurrent}
																syncProgress={syncProgress}
																onAnswerSubmit={handleAnswerSubmit}/>)}
			{currentScreen === 'LEADERBOARD' && (<LeaderboardScreen userNickname={userNickname || 'Вы'}
																	userScore={userScore}
																	roomPlayers={leaderboardPlayers}
																	onNext={() => setCurrentScreen(isRegistered ? 'DASHBOARD' : 'LOGIN')}/>)}
		</div>
	)
}

export default App
