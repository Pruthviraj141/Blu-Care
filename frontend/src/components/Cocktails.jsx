// src/components/Cocktails.jsx - 60fps iOS-Smooth Alternating Timeline & Flowing Energy Pulse
import { motion } from 'motion/react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';

const IOS_EASE = [0.16, 1, 0.3, 1];

const EnergyStepConnector = ({ flip = false, delay = 0 }) => {
	// Shallow, elongated organic curve (non-circular) with scroll-triggered anime draw-in
	const d = flip
		? 'M 60 2 C 44 12, 44 26, 60 38'
		: 'M 60 2 C 76 12, 76 26, 60 38';
	const markerId = `goldArrow-${flip ? 'L' : 'R'}`;
	const gradId = `goldBeam-${flip ? 'L' : 'R'}`;

	return (
		<motion.div
			initial={{ opacity: 0, scaleY: 0.35, y: -6 }}
			whileInView={{ opacity: 1, scaleY: 1, y: 0 }}
			viewport={{ once: false, amount: 0.25 }}
			transition={{ duration: 0.5, delay: delay * 0.5, ease: IOS_EASE }}
			className="flex justify-center py-0.5 origin-top"
			aria-hidden="true"
		>
			<svg
				viewBox="0 0 120 42"
				fill="none"
				className="w-28 sm:w-32 h-9 sm:h-10 overflow-visible"
			>
				<defs>
					<linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
						<stop offset="0%" stopColor="#FEF08A" />
						<stop offset="50%" stopColor="#FACC15" />
						<stop offset="100%" stopColor="#F59E0B" />
					</linearGradient>
					<marker
						id={markerId}
						viewBox="0 0 10 10"
						refX="7"
						refY="5"
						markerWidth="5.5"
						markerHeight="5.5"
						orient="auto-start-reverse"
					>
						<path
							d="M 1.5 1.5 L 8.5 5 L 1.5 8.5"
							fill="none"
							stroke="#FACC15"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</marker>
				</defs>

				{/* Subtle elongated base guide */}
				<path
					d={d}
					stroke="var(--border-light)"
					strokeWidth="3"
					strokeLinecap="round"
					markerEnd={`url(#${markerId})`}
				/>

				{/* Smooth golden energy beam gliding along the curve */}
				<motion.path
					d={d}
					stroke={`url(#${gradId})`}
					strokeWidth="3.6"
					strokeLinecap="round"
					style={{ filter: 'drop-shadow(0 0 5px rgba(250, 204, 21, 0.45))' }}
					initial={{ pathLength: 0.38, pathOffset: 0, opacity: 0 }}
					animate={{
						pathOffset: [0, 0.65],
						opacity: [0, 1, 1, 0],
					}}
					transition={{
						duration: 1.35,
						repeat: Infinity,
						repeatDelay: 0.25,
						delay,
						ease: 'easeInOut',
					}}
				/>
			</svg>
		</motion.div>
	);
};

const Cocktails = () => {
	return (
		<section id="cocktails" className="relative overflow-hidden bg-bg-surface py-14 md:py-24 px-4 sm:px-5">
			<img
				src="/images/cocktail-left-leaf.png"
				alt=""
				aria-hidden="true"
				id="c-left-leaf"
				className="hidden md:block opacity-10 pointer-events-none"
			/>
			<img
				src="/images/cocktail-right-leaf.png"
				alt=""
				aria-hidden="true"
				id="c-right-leaf"
				className="hidden md:block opacity-10 pointer-events-none"
			/>

			<div className="container mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
				{/* Card 1: Alternating Left/Right Timeline with Smooth Energy Pulse */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.12 }}
					transition={{ duration: 0.55, ease: IOS_EASE }}
					className="p-5 sm:p-8 rounded-3xl bg-bg-card border border-light shadow-base relative overflow-hidden"
				>
					<div className="flex items-center justify-between gap-3 mb-6">
						<h2 className="text-gradient uppercase tracking-widest text-xs sm:text-sm font-semibold">
							How BluCare+ Checks Your Health
						</h2>
						<span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-sage bg-sage/10 border border-sage/20 px-2.5 py-1 rounded-full shrink-0">
							<motion.span
								animate={{ scale: [1, 1.4, 1], opacity: [0.55, 1, 0.55] }}
								transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
								className="w-1.5 h-1.5 rounded-full bg-sage"
							/>
							4 Steps
						</span>
					</div>

					<div className="relative">
						<div className="hidden sm:block absolute left-3 top-4 bottom-4 w-[2px] bg-light rounded-full overflow-hidden">
							<motion.div
								animate={{ y: ['-20%', '120%'] }}
								transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
								className="w-full h-14 bg-gradient-to-b from-transparent via-sage to-transparent"
							/>
						</div>

						<div className="space-y-1 sm:pl-7">
							{workflowSteps.map(({ name, country, detail, price }, idx) => {
								const fromLeft = idx % 2 === 0;
								return (
									<div key={name}>
										<motion.div
											initial={{ opacity: 0, x: fromLeft ? -22 : 22 }}
											whileInView={{ opacity: 1, x: 0 }}
											viewport={{ once: false, amount: 0.15 }}
											transition={{ duration: 0.5, delay: idx * 0.06, ease: IOS_EASE }}
											whileTap={{ scale: 0.985 }}
											className="p-3.5 sm:p-4 rounded-2xl bg-bg-base/60 border border-light hover:border-sage/35 transition-colors flex items-center justify-between gap-3"
										>
											<div className="min-w-0">
												<h3 className="text-primary text-base sm:text-lg font-medium leading-snug">
													{name}
												</h3>
												<p className="text-subdued text-[11px] mt-0.5 uppercase tracking-wider">
													{country} · {detail}
												</p>
											</div>
											<span className="text-sage font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-sage/10 border border-sage/20 shrink-0">
												{price}
											</span>
										</motion.div>

										{idx < workflowSteps.length - 1 && (
											<EnergyStepConnector flip={fromLeft} delay={idx * 0.22} />
										)}
									</div>
								);
							})}
						</div>
					</div>
				</motion.div>

				{/* Card 2: Built For Everyday Care with Smooth ECG Waveform */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.12 }}
					transition={{ duration: 0.55, delay: 0.06, ease: IOS_EASE }}
					className="p-5 sm:p-8 rounded-3xl bg-bg-card border border-light shadow-base flex flex-col justify-between"
				>
					<div>
						<div className="flex items-center justify-between gap-4 mb-6">
							<h2 className="text-gradient uppercase tracking-widest text-xs sm:text-sm font-semibold">
								Built For Everyday Care
							</h2>
							<svg width="84" height="26" viewBox="0 0 84 26" fill="none" aria-hidden="true" className="shrink-0">
								<path
									d="M2 14H20L25 5L31 22L37 9L41 14H82"
									stroke="var(--border-light)"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<motion.path
									d="M2 14H20L25 5L31 22L37 9L41 14H82"
									stroke="#FACC15"
									strokeWidth="2.4"
									strokeLinecap="round"
									strokeLinejoin="round"
									initial={{ pathLength: 0.35, pathOffset: 0, opacity: 0 }}
									animate={{ pathOffset: [0, 0.7], opacity: [0, 1, 1, 0] }}
									transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
								/>
							</svg>
						</div>

						<div className="space-y-3.5">
							{coreIntelligence.map(({ name, country, detail, price }, idx) => {
								const fromLeft = idx % 2 === 1;
								return (
									<motion.div
										key={name}
										initial={{ opacity: 0, x: fromLeft ? -20 : 20 }}
										whileInView={{ opacity: 1, x: 0 }}
										viewport={{ once: false, amount: 0.15 }}
										transition={{ duration: 0.5, delay: idx * 0.06, ease: IOS_EASE }}
										whileTap={{ scale: 0.985 }}
										className="p-3.5 sm:p-4 rounded-2xl bg-bg-base/60 border border-light hover:border-sage/35 transition-colors flex items-center justify-between gap-3"
									>
										<div className="min-w-0">
											<h3 className="text-primary text-base sm:text-lg font-medium leading-snug">
												{name}
											</h3>
											<p className="text-subdued text-[11px] mt-0.5 uppercase tracking-wider">
												{country} · {detail}
											</p>
										</div>
										<span className="text-sage font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-sage/10 border border-sage/20 shrink-0">
											{price}
										</span>
									</motion.div>
								);
							})}
						</div>
					</div>
				</motion.div>
			</div>
		</section>
	);
};

export default Cocktails;
