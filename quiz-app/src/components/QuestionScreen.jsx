import { useState, useEffect } from 'react';

export default function QuestionScreen({questions, currentQuestionIndex, hasAnswered, syncProgress, onAnswerSubmit}) {
	const question = questions[currentQuestionIndex];
	const [selectedAnswerId, setSelectedAnswerId] = useState([]);
	const [timeLeft, setTimeLeft] = useState(question?.time_limit || 15);
	const [isLocked, setIsLocked] = useState(false);
	
	const isMultiple = question?.answers?.filter(a => a.is_correct).length > 1;
  
	useEffect(() => {
	    setSelectedAnswerId([]);
	    setIsLocked(false);
	    setTimeLeft(question?.time_limit || 15);
	}, [currentQuestionIndex, question]);
	

	useEffect(() => {
	    if (isLocked || hasAnswered) return;
	
	    if (timeLeft <= 0) {
	        handleTimeOut();
	        return;
	    }
	
	    const timer = setTimeout(() => {
	        setTimeLeft(prev => prev - 1);
	    }, 1000);
	
	    return () => clearTimeout(timer);
	}, [timeLeft, isLocked, hasAnswered]);
	
	const handleTimeOut = () => {
	    setIsLocked(true);
	    onAnswerSubmit(0);
	};
	
	const calculateAndSubmit = (selectedIds) => {
	    const correctAnswers = question.answers.filter(a => a.is_correct);
	    const totalPoints = question.points || 10;
	        
	    let pointsEarned = 0;
	
	    if (isMultiple) {
	        let correctSelected = 0;
	        let wrongSelected = 0;
	
	        selectedIds.forEach(id => {
	            const ans = question.answers.find(a => a.id === id);
	            if (ans?.is_correct) correctSelected++;
	            else wrongSelected++;
	        });
	
	        const pointsPerAnswer = totalPoints / correctAnswers.length;
	        pointsEarned = Math.round((correctSelected * pointsPerAnswer) - (wrongSelected * pointsPerAnswer));
	            
	        if (pointsEarned < 0) pointsEarned = 0;
	    } else {
	            
	        const ans = question.answers.find(a => a.id === selectedIds[0]);
	        if (ans?.is_correct) pointsEarned = totalPoints;
	    }
	
	    onAnswerSubmit(pointsEarned);
	};
  
	const handleAnswerClick = (answer) => {
	    if (isLocked || hasAnswered) return;
	    if (isMultiple) {
	        setSelectedAnswerId(prev => {
	            if (prev.includes(answer.id)) {
	                return prev.filter(id => id !== answer.id);
	            } else {
	                return [...prev, answer.id];
	            }
	        });
	    } else {

	         setIsLocked(true);
	        setSelectedAnswerId([answer.id]);
	        calculateAndSubmit([answer.id]);
	    }
	};
	
	const handleMultipleSubmit = () => {
	        setIsLocked(true);
	        calculateAndSubmit(selectedAnswerId);
	    };
	
	if (!question) return <div style={{ color: 'var(--text-main)', textAlign: 'center' }}>Загрузка вопроса...</div>;
  
	return (
	    <div className="quiz-card" style={{ maxWidth: '600px', margin: '0 auto', position: 'relative' }}>
	
			<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
	            <span style={{ fontWeight: '700', color: '#7B2CBF' }}>Вопрос {currentQuestionIndex + 1} из {questions.length}</span>
	            <div style={{
	                backgroundColor: timeLeft <= 5 ? '#e63946' : '#7B2CBF',
	                color: '#fff',
	                padding: '6px 14px',
	                borderRadius: '20px',
	                fontWeight: '800',
	                fontSize: '14px',
	                transition: 'background-color 0.3s'
	            }}>{timeLeft} сек</div>
	        </div>
			
			{syncProgress && syncProgress.totalPlayers > 0 && (
				<div style={{ 
					fontSize: '15px', 
					fontWeight: '700', 
					color: '#fff', 
					backgroundColor: '#7B2CBF',
					padding: '8px 18px',
					borderRadius: '30px',
					boxShadow: '0 4px 10px rgba(123, 44, 191, 0.2)'
				}}>
					Ответило: {syncProgress.answeredCount} из {syncProgress.totalPlayers}
				</div>
			)}
	
	        <h2 style={{ fontSize: '22px', marginBottom: '25px', color: 'var(--text-main)', textAlign: 'center', lineHeight: '1.4' }}>{question.question_text}</h2>
			
			{question.image_data && (
			    <div style={{ marginBottom: '20px', textAlign: 'center' }}>
			        <img 
			            src={question.image_data} 
			            alt="Иллюстрация к вопросу" 
			            style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '12px', objectFit: 'contain' }}/>
			    </div>
			)}
			
	        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
	            {question.answers.map((ans) => {
	                const isSelected = selectedAnswerId.includes(ans.id);
	                let btnBg = '#f8f9fa';
	                let btnBorder = '2px solid rgba(123, 44, 191, 0.1)';
	                let textColor = 'var(--text-main)';
	
	                if (isLocked) {
	                    if (isSelected) {
	                        btnBg = ans.is_correct ? '#2a9d8f' : '#e63946';
	                        btnBorder = ans.is_correct ? '2px solid #2a9d8f' : '2px solid #e63946';
	                        textColor = '#fff';
	                    } else if (ans.is_correct) {
	                        btnBg = 'rgba(42, 157, 143, 0.15)';
	                        btnBorder = '2px dashed #2a9d8f';
	                    }
					} else {
						if (isSelected) {
							btnBg = 'rgba(123, 44, 191, 0.1)';
							btnBorder = '2px solid #7B2CBF';
						}
					} 
	
	                return (
	                    <button
	                        key={ans.id}
	                        disabled={isLocked || hasAnswered}
	                        onClick={() => handleAnswerClick(ans)}
	                        style={{
	                            padding: '16px 20px',
	                            borderRadius: '16px',
	                            backgroundColor: btnBg,
	                            border: btnBorder,
	                            color: textColor,
	                            fontSize: '16px',
	                            fontWeight: '600',
	                            textAlign: 'left',
	                            cursor: (isLocked || hasAnswered) ? 'default' : 'pointer',
	                            transition: 'all 0.2s',
	                             outline: 'none'
	                        }}>{ans.answer_text}</button>
	                );
	            })}
	        </div>
			
			{isMultiple && !isLocked && !hasAnswered && (
			    <button 
			        onClick={handleMultipleSubmit}
			        disabled={selectedAnswerId.length === 0}
			        style={{
			            marginTop: '20px',
			            width: '100%',
			            padding: '14px',
			            backgroundColor: selectedAnswerId.length > 0 ? '#7B2CBF' : '#ccc',
			            color: '#fff',
			            border: 'none',
			            borderRadius: '16px',
			            fontSize: '16px',
			            fontWeight: '700',
			            cursor: selectedAnswerId.length > 0 ? 'pointer' : 'not-allowed'
			        }}>Ответить</button>
			)}
	    </div>
	);
}