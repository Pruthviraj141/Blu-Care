// src/components/Cocktails.jsx - 60fps iOS-Smooth Alternating Timeline & Flowing Energy Pulse
import { motion } from 'motion/react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';

const IOS_EASE = [0.16, 1, 0.3, 1];

const EnergyStepConnector = ({ flip = false, delay = 0 }) => {
	const d = flip ? 'M 44 2 C 44 15, 12 11, 12 24' : 'M 12 2 C 12 15, 44 11, 44 24';
	return (
		<div className={`flex ${flip ? 'justify-start pl-6' : 'justify-end pr-6'} py-1`} aria-hidden="true">
			<svg width="56" height="28" viewBox="0 0 56 28" fill="none" className="overflow-visible">
				{/* Subtle base guide */}
				<path d={d} stroke="var(--border-light)" strokeWidth="1.75" strokeLinecap="round" />

				{/* Smooth liquid energy pulse gliding down the curve */}
				<motion.path
					d={d}
					stroke="var(--accent-sage)"
					strokeWidth="2.5"
					strokeLinecap="round"
					initial={{ pathLength: 0.3, pathOffset: 0, opacity: 0 }}
					animate={{
						pathOffset: [0, 0.72],
						opacity: [0, 1, 1, 0],
					}}
					transition={{
						duration: 1.6,
						repeat: Infinity,
						repeatDelay: 0.35,
						delay,
						ease: 'easeInOut',
					}}
				/>

				{/* Crisp Arrowhead */}
				<path
					d={flip ? 'M 7.5 19.5 L 12 24.5 L 16.5 19.5' : 'M 39.5 19.5 L 44 24.5 L 48.5 19.5'}
					stroke="var(--accent-sage)"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					opacity="0.85"
				/>
			</svg>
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
											<EnergyStepConnector flip={fromLeft} delay={idx * 0.25} />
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
									stroke="var(--accent-sage)"
									strokeWidth="2.2"
									strokeLinecap="round"
									strokeLinejoin="round"
									initial={{ pathLength: 0.35, pathOffset: 0, opacity: 0 }}
									animate={{ pathOffset: [0, 0.7], opacity: [0, 1, 1, 0] }}
									transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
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
