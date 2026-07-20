import { useState } from 'react';

export default function CreateQuizScreen({ onSave, onCancel }) {
	const [quizTitle, setQuizTitle] = useState('');
	const [quizDescription, setQuizDescription] = useState('');
	const [quizCategory, setQuizCategory] = useState('');

	const [questions, setQuestions] = useState([{
		id: Date.now(),
		question_text: '',
		time_limit: 30,
		image: null,
		answers: [
			{ id: 1, answer_text: '', is_correct: true },
			{ id: 2, answer_text: '', is_correct: false },
		]
	}]);

	const handleQuestionImageChange = (qId, e) => {
		const file = e.target.files[0];
		if (file) {
			const reader = new FileReader();
			reader.onloadend = () => {
				setQuestions(questions.map(q => 
					q.id === qId ? { ...q, image: reader.result } : q));
			};
			reader.readAsDataURL(file);
		}};

	const handleRemoveQuestionImage = (qId) => {
		setQuestions(questions.map(q => 
			q.id === qId ? { ...q, image: null } : q));
	};

	const addQuestion = () => {
		setQuestions([
			...questions,
			{
				id: Date.now() + Math.random(),
				question_text: '',
				time_limit: 30,
				image: null,
				answers: [
				  { id: 1, answer_text: '', is_correct: true },
				  { id: 2, answer_text: '', is_correct: false },]
			}
		]);
	};

	const removeQuestion = (qId) => {
		if (questions.length <= 1) {
			alert('В квизе должен быть хотя бы один вопрос!');
			return;
		}
		setQuestions(questions.filter(q => q.id !== qId));
	};

	const handleQuestionChange = (qId, key, value) => {
		setQuestions(questions.map(q => q.id === qId ? { ...q, [key]: value } : q));
	};

	const addAnswerOption = (qId) => {
		setQuestions(questions.map(q => {
			if (q.id === qId) {
				const nextId = q.answers.length > 0 ? Math.max(...q.answers.map(a => a.id)) + 1 : 1;
				return {
					...q,
					answers: [...q.answers, { id: nextId, answer_text: '', is_correct: false }]
				};
			}
		return q;}));
	};

	const removeAnswerOption = (qId, ansId) => {
		setQuestions(questions.map(q => {
			if (q.id === qId) {
				if (q.answers.length <= 2) {
					alert('Должно быть минимум 2 варианта ответа!');
					return q;
				}
				return {
					...q,
					answers: q.answers.filter(ans => ans.id !== ansId)
				};
			}
		return q;}));
	};

	const handleAnswerTextChange = (qId, ansId, text) => {
		setQuestions(questions.map(q => {
			if (q.id === qId) {
				return {
					...q,
					answers: q.answers.map(ans => ans.id === ansId ? { ...ans, answer_text: text } : ans)
				};
			}
		return q;}));
	};

	const handleCorrectAnswerChange = (qId, ansId) => {
		setQuestions(questions.map(q => {
			if (q.id === qId) {
				return {
					...q,
					answers: q.answers.map(ans => 
						ans.id === ansId ? { ...ans, is_correct: !ans.is_correct } : ans
					)
				};
			}
		return q;}));
	};

	const handleSave = () => {
		if (!quizTitle.trim()) {
			alert('Укажите название квиза!');
			return;
		}
		if (!quizCategory.trim()) {
			alert('Укажите категорию!');
			return;
		}

		for (let i = 0; i < questions.length; i++) {
			const q = questions[i];
			if (!q.question_text.trim()) {
				alert(`Заполните вопрос №${i + 1}!`);
				return;
			}
			if (!q.time_limit || q.time_limit <= 0) {
				alert(`Укажите корректное время для вопроса №${i + 1}!`);
				return;
			}
			const hasCorrect = q.answers.some(ans => ans.is_correct);
			if (!hasCorrect) {
				alert(`Выберите правильный ответ в вопросе №${i + 1}!`);
				return;
			}
			for (let ans of q.answers) {
				if (!ans.answer_text.trim()) {
					alert(`Заполните все варианты в вопросе №${i + 1}!`);
					return;
				}
			}
		}

		const newQuiz = {
			id: Date.now(),
			title: quizTitle,
			description: quizDescription,
			category: quizCategory,
			date: `Создан: ${new Date().toLocaleDateString()}`,
			questionsCount: questions.length,
			questions: questions
		};

		onSave(newQuiz);
	};

	return (
		<div className="quiz-card" style={{ textAlign: 'stretch', maxWidth: '600px', margin: '0 auto' }}>
			<h2 className="quiz-title" style={{ marginBottom: '15px' }}>Конструктор Квизов</h2>
		  
			<div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
				<input 
					type="text" 
					className="quiz-input" 
					placeholder="Название квиза..."
					value={quizTitle}
					onChange={(e) => setQuizTitle(e.target.value)}
					style={{ fontWeight: '700', fontSize: '18px' }}/>

				<input 
					type="text" 
					className="quiz-input" 
					placeholder="Категория..."
					value={quizCategory}
					onChange={(e) => setQuizCategory(e.target.value)}
					style={{ fontSize: '14px' }}/>

				<textarea 
					className="quiz-input" 
					placeholder="Описание квиза..."
					value={quizDescription}
					onChange={(e) => setQuizDescription(e.target.value)}
					style={{ fontSize: '14px', minHeight: '50px', resize: 'vertical', fontFamily: 'inherit' }}/>
			</div>

			<hr style={{ border: 'none', borderTop: '1px solid rgba(123, 44, 191, 0.1)', margin: '20px 0' }} />

			<div style={{ maxHeight: '450px', overflowY: 'auto', paddingRight: '8px', marginBottom: '20px' }}>
				{questions.map((q, index) => (
					<div key={q.id} style={{backgroundColor: 'rgba(123, 44, 191, 0.02)',
											border: '1px solid rgba(123, 44, 191, 0.1)',
											borderRadius: '16px',
											padding: '15px',
											marginBottom: '15px',
											textAlign: 'left'}}>
					
						<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
							<span style={{ fontWeight: '700', color: 'var(--primary-color)' }}>Вопрос {index + 1}</span>
					  
							<div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
								<div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
									<span style={{ fontSize: '12px', color: '#666' }}>Время:</span>
									<input 
										type="number" 
										value={q.time_limit} 
										onChange={(e) => handleQuestionChange(q.id, 'time_limit', Number(e.target.value))}
										style={{width: '50px',
												border: '1px solid rgba(123, 44, 191, 0.2)',
												borderRadius: '8px',
												padding: '4px 6px',
												fontSize: '13px',
												textAlign: 'center',
												outline: 'none'}}
										min="1"/>
									<span style={{ fontSize: '12px', color: '#666' }}>сек</span>
								</div>

								<button onClick={() => removeQuestion(q.id)} style={{background: 'none',
																					border: 'none',
																					color: '#e63946',
																					cursor: 'pointer',
																					fontSize: '12px',
																					fontWeight: '700'}}>Удалить</button>
							</div>
						</div>

						<div style={{ marginBottom: '12px' }}>
							{q.image ? (
								<div style={{ position: 'relative', width: '100%', height: '130px', backgroundColor: '#f8f9fa', borderRadius: '8px', overflow: 'hidden' }}>
									<img 
										src={q.image} 
										alt="Изображение к вопросу" 
										style={{ width: '100%', height: '100%', objectFit: 'contain' }}/>
									<button onClick={() => handleRemoveQuestionImage(q.id)} style={{position: 'absolute',
																									top: '8px',
																									right: '8px',
																									backgroundColor: 'rgba(230, 57, 70, 0.95)',
																									color: '#fff',
																									border: 'none',
																									borderRadius: '6px',
																									padding: '3px 8px',
																									fontSize: '11px',
																									fontWeight: '700',
																									cursor: 'pointer'}}>✖</button>
								</div>
							) : (
								<label style={{display: 'flex',
												justifyContent: 'center',
												alignItems: 'center',
												height: '45px',
												border: '1px dashed rgba(123, 44, 191, 0.25)',
												borderRadius: '8px',
												cursor: 'pointer',
												color: '#7B2CBF',
												fontWeight: '600',
												fontSize: '12px',
												backgroundColor: '#fff'}}>
									<span>Добавить изображение</span>
									<input 
										type="file" 
										accept="image/*" 
										onChange={(e) => handleQuestionImageChange(q.id, e)} 
										style={{ display: 'none' }} />
								</label>
							)}
						</div>

						<input 
							type="text" 
							className="quiz-input" 
							placeholder="Формулировка вопроса..." 
							value={q.question_text}
							onChange={(e) => handleQuestionChange(q.id, 'question_text', e.target.value)}
							style={{ marginBottom: '12px' }}/>

						<div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
							{q.answers.map(ans => (
								<div key={ans.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
									<input 
										type="checkbox" 
										checked={ans.is_correct}
										onChange={() => handleCorrectAnswerChange(q.id, ans.id)}
										style={{width: '18px',
												height: '18px',
												accentColor: '#7B2CBF',
												cursor: 'pointer'}}/>
							  
									<input 
										type="text" 
										placeholder="Вариант ответа..." 
										value={ans.answer_text}
										onChange={(e) => handleAnswerTextChange(q.id, ans.id, e.target.value)}
										style={{flex: 1,
												padding: '8px 12px',
												borderRadius: '8px',
												fontSize: '14px',
												outline: 'none',
												boxSizing: 'border-box',
												border: ans.is_correct ? '2px solid #7B2CBF' : '1px solid rgba(123, 44, 191, 0.15)' }}/>	
									<button 
										onClick={() => removeAnswerOption(q.id, ans.id)} 
										style={{fontSize: '14px',
												cursor: 'pointer',
												backgroundColor: 'rgba(230, 57, 70, 0.95)',
												color: '#fff',
												border: 'none',
												borderRadius: '6px',}}>✖</button>
								</div>
							))}
						</div>

						<button 
							onClick={() => addAnswerOption(q.id)} 
							style={{backgroundColor: 'transparent',
									border: '1px dashed var(--primary-color)',
									color: 'var(--primary-color)',
									borderRadius: '8px',
									padding: '6px 12px',
									fontSize: '12px',
									fontWeight: '600',
									cursor: 'pointer',
									width: '100%',
									textAlign: 'center',
									marginTop: '5px'}}>Добавить вариант ответа</button>
					</div>
				))}
			</div>

			<div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
				<button className="quiz-btn" onClick={addQuestion} style={{ backgroundColor: '#7B2CBF' }}>Добавить вопрос</button>
				<div style={{ display: 'flex', gap: '10px' }}>
					<button className="quiz-btn" onClick={handleSave} style={{ flex: 2 }}>Сохранить Квиз</button>
					<button className="quiz-btn" onClick={onCancel} style={{ flex: 1, backgroundColor: '#e63946' }}>Отмена</button>
				</div>
			</div>
		</div>
	);
}