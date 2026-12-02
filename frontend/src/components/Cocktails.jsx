// src/components/Cocktails.jsx - 60fps iOS-Smooth Alternating Timeline & Flowing Energy Pulse
import { motion } from 'motion/react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';

const IOS_EASE = [0.16, 1, 0.3, 1];

const EnergyStepConnector = ({ flip = false, delay = 0 }) => {
	// Tilted diagonal S-curve sweeping from left/right edges like a lightning arc
	const d = flip
		? 'M 22 3 C 34 11, 78 14, 96 29'
		: 'M 98 3 C 86 11, 42 14, 24 29';
	const head = flip
		? 'M 88 26 L 97 30 L 94 20.5'
		: 'M 32 26 L 23 30 L 26 20.5';

	return (
		<div className="flex justify-center py-0.5" aria-hidden="true">
			<motion.svg
				width="120"
				height="34"
				viewBox="0 0 120 34"
				fill="none"
				animate={{ rotate: flip ? [-1.5, 1.5, -1.5] : [1.5, -1.5, 1.5] }}
				transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay }}
				className="overflow-visible"
			>
				<defs>
					<linearGradient id={`goldBolt-${flip ? 'L' : 'R'}`} x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" stopColor="#FEF08A" />
						<stop offset="50%" stopColor="#FACC15" />
						<stop offset="100%" stopColor="#F59E0B" />
					</linearGradient>
				</defs>

				{/* Subtle base arc */}
				<path d={d} stroke="var(--border-light)" strokeWidth="3.2" strokeLinecap="round" />

				{/* Electric golden lightning arc */}
				<motion.path
					d={d}
					stroke={`url(#goldBolt-${flip ? 'L' : 'R'})`}
					strokeWidth="3.8"
					strokeLinecap="round"
					style={{ filter: 'drop-shadow(0 0 5px rgba(250, 204, 21, 0.5))' }}
					initial={{ pathLength: 0.42, pathOffset: 0, opacity: 0.2 }}
					animate={{
						pathOffset: [0, 0.62],
						opacity: [0.25, 1, 1, 0.25],
					}}
					transition={{
						duration: 1.05,
						repeat: Infinity,
						repeatDelay: 0.35,
						delay,
						ease: [0.22, 1, 0.36, 1],
					}}
				/>

				{/* Tilted Golden Arrowhead */}
				<motion.path
					d={head}
					stroke="#FACC15"
					strokeWidth="3.2"
					strokeLinecap="round"
					strokeLinejoin="round"
					animate={{ opacity: [0.5, 1, 0.5] }}
					transition={{ duration: 1.4, repeat: Infinity, delay, ease: 'easeInOut' }}
				/>
			</motion.svg>
		</div>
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
