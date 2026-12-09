// src/components/Hero.jsx
import { Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { motion } from "motion/react";
import BlurText from "./reactbits/BlurText";

const AnimatedCurvedArrow = () => (
	<motion.span
		animate={{ x: [0, 4, 0] }}
		transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
		className="inline-flex items-center"
		aria-hidden="true"
	>
		<svg width="18" height="18" viewBox="0 0 20 20" fill="none">
			<path
				d="M3.5 11.5C7 11.5 10.5 10 15.5 10M15.5 10L11.5 6M15.5 10L11.5 14"
				stroke="currentColor"
				strokeWidth="1.9"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</motion.span>
);

const Hero = () => {
	const { isSignedIn } = useAuth();

	return (
		<div className="relative overflow-hidden bg-bg-base">
			<section
				id="hero"
				className="relative overflow-hidden min-h-dvh flex flex-col justify-between pt-24 pb-10 sm:pt-28 sm:pb-12 md:py-20 px-4 sm:px-6 lg:px-8"
			>
				{/* Decorative Leaves (Desktop Only so Mobile stays clean) */}
				<img
					src="/images/cocktail-left-leaf.png"
					alt=""
					aria-hidden="true"
					className="hidden md:block left-leaf opacity-25 dark:opacity-35 pointer-events-none"
				/>
				<img
					src="/images/hero-right-leaf.png"
					alt=""
					aria-hidden="true"
					className="hidden md:block right-leaf opacity-25 dark:opacity-35 pointer-events-none"
				/>

				{/* Center Hero Brand & Primary CTA */}
				<div className="relative z-10 flex flex-col items-center w-full max-w-4xl mx-auto my-auto text-center space-y-5 md:space-y-7">
					<motion.div
						initial={{ filter: "blur(12px)", opacity: 0, y: 22 }}
						animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
						transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
					>
						<h1 className="title font-bold text-gradient leading-none tracking-tight text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem]">
							BluCare+
						</h1>
					</motion.div>

					<BlurText
						text="Doctor-Guided Health Check & Advice"
						delay={55}
						stepDuration={0.5}
						animateBy="words"
						direction="bottom"
						className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-sage justify-center"
					/>

					<motion.div
						initial={{ filter: "blur(10px)", opacity: 0, y: 18 }}
						animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
						transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
						className="pt-1"
					>
						<Link
							to={isSignedIn ? "/app/chat" : "/sign-in"}
							className="tactile-btn inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider no-underline"
						>
							<span>Start Health Check</span>
							<AnimatedCurvedArrow />
						</Link>
					</motion.div>
				</div>

				{/* Bottom Content (Animated with Blur-Fade-Slide on both Mobile & Desktop) */}
				<div className="relative z-10 w-full max-w-7xl mx-auto pt-8 md:pt-0">
					<div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6 lg:gap-10 w-full">
						<motion.div
							initial={{ filter: "blur(10px)", opacity: 0, y: 18 }}
							animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
							transition={{ duration: 0.85, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
							className="space-y-2.5 text-center lg:text-left"
						>
							<p className="text-subdued uppercase tracking-[0.2em] font-medium text-[11px]">
								Trusted Across India
							</p>
							<p className="font-semibold text-xl sm:text-2xl text-gradient">
								Clear Medical Guidance · Care You Can Trust
							</p>
						</motion.div>

						<motion.div
							initial={{ filter: "blur(10px)", opacity: 0, y: 18 }}
							animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
							transition={{ duration: 0.85, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
							className="lg:max-w-sm text-center lg:text-left space-y-3"
						>
							<p className="text-xs sm:text-sm md:text-base text-secondary leading-relaxed">
								BluCare+ brings together trusted medical knowledge and empathetic care, giving you a safe space to check symptoms and plan your next steps.
							</p>
							<a
								href="#cocktails"
								className="group inline-flex items-center gap-3 text-sage font-medium text-sm hover:text-aqua transition-colors no-underline"
							>
								<span>See How It Works</span>
								<div className="w-8 h-[1px] bg-sage group-hover:w-12 group-hover:bg-aqua transition-all" />
							</a>
						</motion.div>
					</div>
				</div>
			</section>

			{/* Restored Hero Background Image with Subtle Smooth Tilt */}
			<div className="video absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
				<motion.img
					src="/images/under-img.jpg"
					alt="Background"
					initial={{ opacity: 0, scale: 1.08, rotate: -2 }}
					animate={{ opacity: 0.25, scale: 1.03, rotate: 0 }}
					transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
					className="object-cover w-full h-full will-change-transform"
				/>
			</div>
		</div>
	);
};

export default Hero;
