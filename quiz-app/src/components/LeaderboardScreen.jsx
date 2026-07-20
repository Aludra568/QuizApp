import { useState, useEffect } from 'react';

export default function LeaderboardScreen({ userNickname, userScore, roomPlayers = [], onNext }) {
	const [results, setResults] = useState([]);
		
		useEffect(() => {
			let sorted = [];
			
			if (roomPlayers && roomPlayers.length > 0) {
				sorted = [...roomPlayers].sort((a, b) => b.score - a.score);
			} else {
				sorted = [{ id: 'solo-me', name: userNickname, score: userScore }];
			}
		
			const colorMedals = ['#FFD700', '#C0C0C0', '#CD7F32'];
			const coloredResults = sorted.map((player, index) => {
				return {
					...player,
					medalColor: index < 3 ? colorMedals[index] : '#7B2CBF',
					place: index + 1
				};
			});
		
			setResults(coloredResults);
		}, [userNickname, userScore, roomPlayers]);

	return (
		<div className="quiz-card" style={{ textAlign: 'stretch', maxWidth: '450px', margin: '0 auto' }}>
      
			<div style={{ textAlign: 'center', marginBottom: '25px' }}>
				<span style={{ fontSize: '13px', color: '#7B2CBF', fontWeight: '700', letterSpacing: '1px' }}>ИГРА ЗАВЕРШЕНА</span>
				<h2 style={{ margin: '5px 0 0 0', fontSize: '26px', color: 'var(--text-main)' }}>Таблица лидеров</h2>
			</div>

			<hr style={{ border: 'none', borderTop: '1px solid rgba(123, 44, 191, 0.1)', margin: '15px 0' }} />


			<div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '25px' }}>
				{results.map((player, index) => {
					const place = index + 1;
					const isPodium = place <= 3;

					return (
						<div 
							key={player.id} 
							style={{padding: '12px 16px',
									backgroundColor: '#ffffff',
									borderRadius: '16px',
									display: 'flex',
									justifyContent: 'space-between',
									alignItems: 'center',
									boxShadow: '0 2px 4px rgba(0, 0, 0, 0.01)',
									border: isPodium ? `2px solid ${player.medalColor}` : '2px solid rgba(123, 44, 191, 0.1)'}}>
							<div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
								<div style={{width: '28px',
											height: '28px',
											borderRadius: '50%',
											display: 'flex',
											justifyContent: 'center',
											alignItems: 'center',
											fontSize: '13px',
											fontWeight: '800',
											flexShrink: 0,
											backgroundColor: player.medalColor,
											color: isPodium ? '#000' : '#fff',}}>
									{place}</div>
								<span style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-main)' }}>{player.name}</span>
							</div>


							<div style={{ fontWeight: '800', fontSize: '16px', color: 'var(--text-main)' }}>
								{player.score} <span style={{ fontSize: '12px', fontWeight: '500', color: '#666' }}>очк.</span>
							</div>
						</div>
					);
				})}
			</div>


			<button 
				className="quiz-btn" 
				onClick={onNext}
				style={{ backgroundColor: 'var(--primary-color)' }}>Вернуться в меню</button>

		</div>
	);
}