import { useState } from 'react';

export const formatDateTime = (isoString) => {
	if (!isoString) return '';
    
    const date = new Date(isoString);
    
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(',', ' в');
  };

export default function DashboardScreen({ nickname, createdQuizzes, playerHistory, onCreateQuiz, onStartQuiz, onJoinLobby, onLogout }) {

  const [roomCode, setRoomCode] = useState("");
  const [role, setRole] = useState(0);
  
  const submit = () => {
      if (role === 0) {
        onJoinLobby(roomCode);
      } else {
        onCreateQuiz();
      }
    };

  return (
    <div className="quiz-card" style={{ textAlign: 'stretch' }}>
	
		<div style={{ 
			display: 'flex', 
		    justifyContent: 'space-between', 
		    alignItems: 'center', 
		    marginBottom: '24px',
		    borderBottom: '1px solid rgba(123, 44, 191, 0.1)',
		    paddingBottom: '15px'
		    }}>
		    <div style={{ textAlign: 'left' }}>
		        <h2 style={{ margin: 0, fontSize: '20px', color: 'var(--text-main)' }}>Добро пожаловать, {nickname}</h2>
		        <span style={{ fontSize: '13px', color: '#7B2CBF', fontWeight: '600' }}>Личный кабинет</span>
		    </div>
		    <button 
		        onClick={onLogout}
		        style={{ 
		            background: 'none', 
		            border: 'none', 
		            color: '#e63946', 
		            cursor: 'pointer', 
		            fontWeight: '700',
		            fontSize: '14px' }}>Выйти</button>
		</div>
	
	
        <div className="tab-container">
            <button 
    			className={`tab-btn ${role === 0 ? 'active' : ''}`}
                onClick={() => setRole(0)}>История</button>
    		
    		<button 
    			style={{marginLeft: '10px'}}
    			
                className={`tab-btn ${role === 1 ? 'active' : ''}`}
                onClick={() => setRole(1)}>Библиотека</button>
        </div>
		
		{role === 0 && (
			<input
				type="text" 
				className="quiz-input"
				placeholder="Введите код комнаты" 
				value={roomCode}
				onChange={(e) => setRoomCode(e.target.value)}/>
		)}
		
		<button
		    className="quiz-btn" 
		    onClick={submit}
		    style={{ marginTop: '10px' }}>{role ? 'Создать новый квиз' : 'Войти в новое лобби по коду'}</button>
    
        
    	{role === 1&& (
    		<div>
    		    <h3 style={{ textAlign: 'left', fontSize: '15px', marginBottom: '12px', color: '#666' }}>Бибилотека тестов:</h3>
    		    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
    		        {createdQuizzes.map(item => (
    		            <div key={item.id} style={{padding: '16px 20px',
													fontSize: '16px',
													fontWeight: '600',
													textAlign: 'left',
													color: 'var(--text-main)',
													backgroundColor: '#ffffff',
													border: '2px solid rgba(123, 44, 191, 0.15)',
													borderRadius: '20px',
													transition: 'all 0.2s ease',
													display: 'flex',
													justifyContent: 'space-between',
													alignItems: 'center',
													boxShadow: '0 4px 6px rgba(0, 0, 0, 0.02)'}}>
    		                <div>
								<div style={{ fontWeight: '700', fontSize: '15px' }}>{item.title}</div>
								<div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>{item.date}</div>
    		                </div>
    		                <div style={{ textAlign: 'right' }}>
								<div style={{ fontWeight: '700', color: 'var(--primary-color)' }}>{item.questionsCount} вопросов</div>
								<button onClick={() => onStartQuiz(item.id)} style={{backgroundColor: 'var(--primary-color)',
																		color: '#fff',
																		border: 'none',
																		borderRadius: '6px',
																		padding: '3px 8px',
																		fontSize: '11px',
																		fontWeight: '600',
																		cursor: 'pointer'}}>Запустить</button>
    		                </div>
    		            </div>
    		        ))}
    		    </div>
    		</div>
    	)}
    	{role === 0 && (
    		<div>
    		    <h3 style={{ textAlign: 'left', fontSize: '15px', marginBottom: '12px', color: '#666' }}>История участия:</h3>
    		    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
    		        {playerHistory.map(item => (
    		            <div key={item.id} style={{padding: '16px 20px',
    												fontSize: '16px',
    												fontWeight: '600',
    												textAlign: 'left',
    												color: 'var(--text-main)',
    												backgroundColor: '#ffffff',
    												border: '2px solid rgba(123, 44, 191, 0.15)',
    												borderRadius: '20px',
													justifyContent: 'space-between',
    												transition: 'all 0.2s ease',
    												display: 'flex',
    												alignItems: 'center',
    												boxShadow: '0 4px 6px rgba(0, 0, 0, 0.02)'}}>
    		                <div>
    							<div style={{ fontWeight: '700', fontSize: '15px' }}>{item.quiz_title}</div>
    							<div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>{formatDateTime(item.played_at)}</div>
    		                </div>
    		                <div style={{ textAlign: 'right'}}>
    							<div style={{ fontWeight: '700', color: 'var(--primary-color)' }}>{item.score} очк.</div>
    							<div style={{ fontSize: '12px', color: '#2a9d8f', fontWeight: '600', marginTop: '2px' }}>{item.place} место</div>
    		                </div>
    		            </div>
    		        ))}
    		    </div>
    		</div>
    	)}	
    </div>
  );

};