// src/components/Menu.jsx - Platform Architecture Overview (Structured 2x2 Matrix + Spring Card)
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { architectureFeatures } from '../../constants/index.js';

const Menu = () => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const currentFeature = architectureFeatures[currentIndex];

	return (
		<section id="menu" className="relative py-16 md:py-24 px-5 bg-bg-surface overflow-hidden">
			<div className="container mx-auto max-w-4xl">
				<motion.div
					initial={{ opacity: 0, y: 16 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.2 }}
					transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
					className="text-center mb-8"
				>
					<h2 className="text-gradient uppercase tracking-widest text-xs sm:text-sm font-semibold">
						How BluCare+ Works
					</h2>
				</motion.div>

				{/* Structured 2x2 Matrix */}
				<div
					className="grid grid-cols-2 gap-2.5 sm:gap-3.5 max-w-xl mx-auto mb-8"
					aria-label="Feature Navigation"
				>
					{architectureFeatures.map((feat, index) => {
						const isActive = index === currentIndex;
						return (
							<motion.button
								key={feat.id}
								type="button"
								whileTap={{ scale: 0.97 }}
								className={`relative px-3.5 sm:px-5 py-3 rounded-2xl border text-left transition-colors duration-200 cursor-pointer ${
									isActive
										? 'tactile-btn border-transparent'
										: 'bg-bg-card border-light text-secondary hover:text-primary hover:border-sage/40'
								}`}
								onClick={() => setCurrentIndex(index)}
							>
								<span
									className={`block text-[10px] font-mono mb-0.5 ${
										isActive ? 'text-white/75' : 'text-subdued'
									}`}
								>
									0{index + 1}
								</span>
								<span className="block text-xs sm:text-sm font-semibold leading-snug">
									{feat.name}
								</span>
							</motion.button>
						);
					})}
				</div>

				{/* Feature Showcase Card */}
				<AnimatePresence mode="wait">
					<motion.div
						key={currentFeature.id}
						initial={{ opacity: 0, y: 14, scale: 0.985 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: -10, scale: 0.985 }}
						transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
						className="w-full bg-bg-card p-6 sm:p-8 md:p-10 rounded-3xl border border-light shadow-base"
					>
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-mono font-semibold text-sage bg-sage/10 border border-sage/20 px-2.5 py-1 rounded-full">
								0{currentIndex + 1}
							</span>
							<p className="text-gradient text-xl sm:text-2xl md:text-3xl font-semibold">
								{currentFeature.name}
							</p>
						</div>

						<div className="space-y-3">
							<h3 className="text-primary text-lg sm:text-xl md:text-2xl font-medium leading-snug">
								{currentFeature.title}
							</h3>
							<p className="text-secondary text-sm sm:text-base font-light leading-relaxed">
								{currentFeature.description}
							</p>
						</div>
					</motion.div>
				</AnimatePresence>
			</div>
		</section>
	);
};

export default Menu;
