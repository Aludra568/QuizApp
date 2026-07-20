import { useState } from 'react';

export default function LoginScreen({ onGuestLogin, onAuthLogin }) {
	const [roomCode, setRoomCode] = useState("");
	const [nickname, setNickName] = useState("");
	const [role, setRole] = useState(0);
	const [mail, setMail] = useState("");
	const [password, setPassword] = useState("");
	
	const submit = () => {
		if (role) {
			if (mail.trim() !== '' && password.trim() !== '') {
				onAuthLogin(mail, password);
			} else {
				alert('Пожалуйста, заполните все поля!');
			}
		} else {
			if (roomCode.trim() !== '' && nickname.trim() !== '') {
				onGuestLogin(roomCode, nickname);
			} else {
				alert('Пожалуйста, заполните все поля!');
			}
		}
			
	}
	
	return (
		<div className="quiz-card" style={{ textAlign: 'stretch' }}>
    	    <div className="tab-container">
    	        <button 
					className={`tab-btn ${role === 0 ? 'active' : ''}`}
    	            onClick={() => setRole(0)}>Быстрая игра</button>
				
				<button 
					style={{marginLeft: '10px'}}
					
    	            className={`tab-btn ${role === 1 ? 'active' : ''}`}
    	            onClick={() => setRole(1)}>Личный кабинет</button>
    	          </div>
			
			<div style={{
    	        backgroundColor: 'rgba(123, 44, 191, 0.03)',
    	        border: '2px dashed rgba(123, 44, 191, 0.2)',
    	        borderRadius: '20px',
    	        padding: '25px 20px',
    	        marginBottom: '30px'
    			}}>
    	        <h3 style={{ 
    	          margin: 0, 
    	          fontSize: '22px', 
    	          lineHeight: '1.4',
    	          color: 'var(--text-main)'}}>{role ? 'Вход в аккаунт' : 'Вход по номеру комнаты'}</h3>
    	    </div>
    	    
			{role === 0 && (
				<>
					<input
						type="text" 
						className="quiz-input"
						placeholder="Введите код комнаты" 
						value={roomCode}
						onChange={(e) => setRoomCode(e.target.value)}/>
						
					<input
						type="text" 
						className="quiz-input"
						placeholder="Введите своё имя" 
						value={nickname}
						onChange={(e) => setNickName(e.target.value)}/>
				</>
			)}
			{role === 1 && (
				<>
					<input
						type="text" 
						className="quiz-input"
						placeholder="Введите почту" 
						value={mail}
						onChange={(e) => setMail(e.target.value)}/>
						
					<input
						type="text" 
						className="quiz-input"
						placeholder="Введите пароль" 
						value={password}
						onChange={(e) => setPassword(e.target.value)}/>
				</>
			)}
    		
			
			<button 
		        className="quiz-btn" 
			    onClick={submit}
			    style={{ marginTop: '10px' }}>{role ? 'Войти в личный кабинет' : 'Войти в комнату'}</button>
				
    	</div>
    );
}