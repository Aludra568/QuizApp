export default function LobbyScreen({ isHost, nickname, roomCode, players, onNext }) {
	return (
		<div className="quiz-card" style={{ textAlign: 'stretch', maxWidth: '500px', margin: '0 auto' }}>
		
			<div style={{ textAlign: 'center', marginBottom: '25px' }}>
		        <span style={{ fontSize: '13px', color: '#7B2CBF', fontWeight: '700', letterSpacing: '1px' }}>{isHost ? 'ВЫ ОРГАНИЗАТОР' : 'ВЫ В ЛОББИ'}</span>
		        <h2 style={{ margin: '5px 0 15px 0', fontSize: '24px', color: 'var(--text-main)' }}>{isHost ? 'Ожидание игроков' : 'Приготовьтесь к игре'}</h2>
		        
		        <div style={{backgroundColor: 'rgba(123, 44, 191, 0.04)',
							border: '1px solid rgba(123, 44, 191, 0.15)',
							borderRadius: '16px',
							padding: '12px 20px',
							display: 'inline-block',
							width: '100%',
							boxSizing: 'border-box'}}>
					<div style={{ fontSize: '11px', color: '#888', textTransform: 'uppercase', fontWeight: '700' }}>Код подключения</div>
					<div style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '2px', color: '#7B2CBF', margin: '4px 0' }}>{roomCode}</div>
		        </div>
		    </div>
		
		    <hr style={{ border: 'none', borderTop: '1px solid rgba(123, 44, 191, 0.1)', margin: '20px 0' }} />
		
		    <div style={{ textAlign: 'left', marginBottom: '25px' }}>
		        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
					<h3 style={{ fontSize: '16px', color: '#666', margin: 0 }}>Участники в комнате:</h3>
					<span style={{backgroundColor: '#7B2CBF',
									color: '#fff',
									fontSize: '12px',
									fontWeight: '700',
									padding: '3px 10px',
									borderRadius: '20px'}}>{players.length} в сети</span>
		        </div>
		
		        <div style={{display: 'grid',
							gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
							gap: '10px',
							maxHeight: '220px',
							overflowY: 'auto',
							padding: '5px'}}>
					{players.length === 0 ? (
						<div style={{gridColumn: '1 / -1',
									textAlign: 'center',
									color: '#999',
									fontSize: '13px',
									padding: '20px 0',
									fontStyle: 'italic'}}>Подключение участников...</div>
					) : (
						players.map(player => (
							<div 
								key={player.id} 
								style={{display: 'flex',
										alignItems: 'center',
										gap: '10px',
										padding: '8px 12px',
										borderRadius: '12px',
										boxShadow: '0 2px 4px rgba(0,0,0,0.01)', 
										border: player.isMe ? '2px solid #7B2CBF' : '1px solid rgba(123, 44, 191, 0.15)',
										backgroundColor: player.isMe ? 'rgba(123, 44, 191, 0.05)' : '#fff'}}>
								<div style={{width: '12px',
											height: '12px',
											borderRadius: '50%',
											flexShrink: 0,
											backgroundColor: player.color }} />
								<div style={{ fontWeight: '600', fontSize: '14px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
									{player.name} {player.isMe && <span style={{ fontSize: '10px', color: '#7B2CBF' }}>(вы)</span>}
								</div>
							</div>
						))
					)}
		        </div>
		    </div>
		
		    {isHost ? (
		        <button 
					className="quiz-btn"
					onClick={onNext}
					disabled={players.length === 0}
					style={{backgroundColor: players.length === 0 ? '#ccc' : '#2a9d8f', 
							cursor: players.length === 0 ? 'not-allowed' : 'pointer',
							transition: 'all 0.2s ease'}}>{players.length === 0 ? 'Ожидание игроков...' : 'Запустить квиз!'}</button>
		    ) : (
		        <div style={{ textAlign: 'center' }}>
					<p style={{ fontSize: '14px', color: '#666', fontWeight: '600', margin: '10px 0' }}>Ожидаем, когда организатор запустит игру...</p>
					
		        </div>
		    )}
		
		</div>
	);
}