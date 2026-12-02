// src/components/Menu.jsx - Platform Architecture Overview
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { architectureFeatures } from '../../constants/index.js';

const Menu = () => {
	const [currentIndex, setCurrentIndex] = useState(0);
	const currentFeature = architectureFeatures[currentIndex];

	return (
		<section id="menu" className="relative py-16 md:py-24 px-5 bg-bg-surface overflow-hidden">
			<div className="container mx-auto max-w-5xl">
				<motion.div
					initial={{ filter: 'blur(8px)', opacity: 0, y: 18 }}
					whileInView={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.2 }}
					transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
					className="text-center mb-8"
				>
					<h2 className="text-gradient uppercase tracking-widest text-xs sm:text-sm font-semibold">
						How BluCare+ Works
					</h2>
				</motion.div>

				<div
					className="grid grid-cols-2 gap-2.5 sm:gap-3.5 max-w-xl mx-auto mb-8 md:mb-10"
					aria-label="Feature Navigation"
				>
					{architectureFeatures.map((feat, index) => {
						const isActive = index === currentIndex;
						return (
							<button
								key={feat.id}
								type="button"
								className={`px-3 sm:px-5 py-2.5 sm:py-3 rounded-2xl border text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer text-center ${
									isActive
										? 'tactile-btn font-semibold border-transparent'
										: 'bg-bg-card border-light text-secondary hover:text-primary hover:border-sage/40'
								}`}
								onClick={() => setCurrentIndex(index)}
							>
								{feat.name}
							</button>
						);
					})}
				</div>

				<div className="flex flex-col items-center">
					<AnimatePresence mode="wait">
						<motion.div
							key={currentFeature.id}
							initial={{ filter: 'blur(8px)', opacity: 0, y: 16 }}
							animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
							exit={{ filter: 'blur(6px)', opacity: 0, y: -12 }}
							transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
							className="w-full lg:max-w-4xl bg-bg-card p-6 sm:p-8 md:p-12 rounded-3xl border border-light shadow-base"
						>
							<div className="mb-6">
								<p className="text-gradient text-2xl sm:text-3xl md:text-4xl font-medium mb-2.5">
									{currentFeature.name}
								</p>
								<div className="w-12 h-1 bg-sage rounded-full opacity-70" />
							</div>

							<div className="space-y-4">
								<h3 className="text-primary text-xl sm:text-2xl md:text-3xl font-normal leading-snug">
									{currentFeature.title}
								</h3>
								<p className="text-secondary text-sm sm:text-base md:text-lg font-light leading-relaxed">
									{currentFeature.description}
								</p>
							</div>
						</motion.div>
					</AnimatePresence>
				</div>
			</div>
		</section>
	);
};

export default Menu;
