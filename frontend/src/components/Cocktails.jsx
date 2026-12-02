// src/components/Cocktails.jsx - Bidirectional Animated Timeline with Flowing Floating Arrows
import { motion } from 'motion/react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';

const CurvedStepConnector = ({ flip = false, delay = 0 }) => (
	<motion.div
		initial={{ opacity: 0, scale: 0.85 }}
		whileInView={{ opacity: 1, scale: 1 }}
		viewport={{ once: false, amount: 0.2 }}
		transition={{ duration: 0.45, delay }}
		className={`flex ${flip ? 'justify-start pl-6' : 'justify-end pr-6'} py-1.5`}
		aria-hidden="true"
	>
		<motion.svg
			width="56"
			height="28"
			viewBox="0 0 56 28"
			fill="none"
			animate={{ y: [0, 3.5, 0] }}
			transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay }}
			className="overflow-visible"
		>
			{/* Base subtle guide */}
			<path
				d={flip ? 'M 44 2 C 44 15, 12 11, 12 23' : 'M 12 2 C 12 15, 44 11, 44 23'}
				stroke="var(--border-light)"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			{/* Continuously flowing animated dash */}
			<motion.path
				d={flip ? 'M 44 2 C 44 15, 12 11, 12 23' : 'M 12 2 C 12 15, 44 11, 44 23'}
				stroke="var(--accent-sage)"
				strokeWidth="2.2"
				strokeLinecap="round"
				strokeDasharray="5 5"
				animate={{ strokeDashoffset: [20, 0] }}
				transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
			/>
			{/* Crisp Arrowhead */}
			<path
				d={flip ? 'M 7 18.5 L 12 24.5 L 17 18.5' : 'M 39 18.5 L 44 24.5 L 49 18.5'}
				stroke="var(--accent-sage)"
				strokeWidth="2.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</motion.svg>
	</motion.div>
);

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
				{/* Card 1: Alternating Left/Right Timeline with Flowing Floating Arrows */}
				<motion.div
					initial={{ filter: 'blur(8px)', opacity: 0, y: 24 }}
					whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.12 }}
					transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
					className="p-5 sm:p-8 rounded-3xl bg-bg-card border border-light shadow-base relative overflow-hidden"
				>
					<div className="flex items-center justify-between gap-3 mb-6">
						<h2 className="text-gradient uppercase tracking-widest text-xs sm:text-sm font-semibold">
							How BluCare+ Checks Your Health
						</h2>
						<span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-sage bg-sage/10 border border-sage/20 px-2.5 py-1 rounded-full shrink-0">
							<motion.span
								animate={{ scale: [1, 1.45, 1], opacity: [0.55, 1, 0.55] }}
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
								transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
								className="w-full h-14 bg-gradient-to-b from-transparent via-sage to-transparent"
							/>
						</div>

						<div className="space-y-1 sm:pl-7">
							{workflowSteps.map(({ name, country, detail, price }, idx) => {
								const fromLeft = idx % 2 === 0;
								return (
									<div key={name}>
										<motion.div
											initial={{
												filter: 'blur(6px)',
												opacity: 0,
												x: fromLeft ? -28 : 28,
											}}
											whileInView={{ filter: 'blur(0px)', opacity: 1, x: 0 }}
											viewport={{ once: false, amount: 0.15 }}
											transition={{
												duration: 0.65,
												delay: idx * 0.08,
												ease: [0.22, 1, 0.36, 1],
											}}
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
											<CurvedStepConnector flip={fromLeft} delay={idx * 0.08} />
										)}
									</div>
								);
							})}
						</div>
					</div>
				</motion.div>

				{/* Card 2: Built For Everyday Care with Continuous Animated ECG Waveform */}
				<motion.div
					initial={{ filter: 'blur(8px)', opacity: 0, y: 24 }}
					whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.12 }}
					transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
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
									initial={{ pathLength: 0, pathOffset: 0 }}
									animate={{ pathLength: [0, 0.65, 0], pathOffset: [0, 0.35, 1] }}
									transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
								/>
							</svg>
						</div>

						<div className="space-y-3.5">
							{coreIntelligence.map(({ name, country, detail, price }, idx) => {
								const fromLeft = idx % 2 === 1;
								return (
									<motion.div
										key={name}
										initial={{
											filter: 'blur(6px)',
											opacity: 0,
											x: fromLeft ? -24 : 24,
										}}
										whileInView={{ filter: 'blur(0px)', opacity: 1, x: 0 }}
										viewport={{ once: false, amount: 0.15 }}
										transition={{
											duration: 0.65,
											delay: idx * 0.08,
											ease: [0.22, 1, 0.36, 1],
										}}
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
