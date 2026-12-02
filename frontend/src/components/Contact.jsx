// src/components/Contact.jsx - Clean iOS-Smooth Animated Footer
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { PhoneCall, Mail, Phone } from 'lucide-react';
import BlurText from './reactbits/BlurText';
import BluCareLogo from './common/BluCareLogo';

const IOS_EASE = [0.16, 1, 0.3, 1];

const Contact = () => {
	const { isSignedIn } = useAuth();

	return (
		<footer id="contact" className="relative pt-16 pb-10 md:pt-24 md:pb-12 px-5 bg-bg-base border-t border-light overflow-hidden">
			<img
				src="/images/footer-left-leaf.png"
				alt=""
				aria-hidden="true"
				id="f-left-leaf"
				className="hidden md:block opacity-10 absolute -left-20 bottom-0 pointer-events-none"
			/>
			<img
				src="/images/footer-right-leaf.png"
				alt=""
				aria-hidden="true"
				id="f-right-leaf"
				className="hidden md:block opacity-10 absolute -right-20 top-0 pointer-events-none"
			/>

			<div className="container mx-auto text-center relative z-10 max-w-4xl">
				<BlurText
					text="Always Here For You"
					delay={50}
					stepDuration={0.45}
					animateBy="words"
					direction="bottom"
					className="text-subdued uppercase tracking-[0.25em] font-medium text-xs mb-5 justify-center"
				/>

				<motion.h2
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.2 }}
					transition={{ duration: 0.6, ease: IOS_EASE }}
					className="text-4xl sm:text-6xl md:text-7xl font-sans font-light leading-tight mb-8 text-primary"
				>
					Start Your <span className="text-gradient font-normal">Journey</span> <br /> With{' '}
					<span className="font-semibold text-gradient">BluCare+</span>
				</motion.h2>

				<motion.div
					initial={{ opacity: 0, y: 16 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.2 }}
					transition={{ duration: 0.55, delay: 0.08, ease: IOS_EASE }}
					className="flex flex-wrap items-center justify-center gap-3 mb-12 md:mb-16"
				>
					<motion.div whileTap={{ scale: 0.96 }}>
						<Link
							to={isSignedIn ? '/app/chat' : '/sign-in'}
							className="tactile-btn inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold no-underline"
						>
							<span>Start Health Check</span>
							<motion.span
								animate={{ x: [0, 4, 0] }}
								transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
								className="inline-flex items-center"
								aria-hidden="true"
							>
								<svg width="17" height="17" viewBox="0 0 20 20" fill="none">
									<path
										d="M3.5 11.5C7 11.5 10.5 10 15.5 10M15.5 10L11.5 6M15.5 10L11.5 14"
										stroke="currentColor"
										strokeWidth="1.9"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</motion.span>
						</Link>
					</motion.div>

					<motion.a
						whileTap={{ scale: 0.96 }}
						href="tel:108"
						className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-bg-card border border-light hover:border-sage/40 text-primary text-xs sm:text-sm font-medium no-underline transition-colors"
					>
						<PhoneCall size={14} className="text-status-risk" />
						<span>108 Ambulance</span>
					</motion.a>
				</motion.div>

				{/* Simple, iOS-Style Animated Footer Card */}
				<motion.div
					initial={{ opacity: 0, y: 16 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: false, amount: 0.15 }}
					transition={{ duration: 0.55, delay: 0.12, ease: IOS_EASE }}
					className="rounded-3xl bg-bg-card border border-light p-5 sm:p-6 shadow-base flex flex-col md:flex-row items-center justify-between gap-5 text-xs"
				>
					<div className="flex items-center gap-2.5 text-primary font-semibold">
						<BluCareLogo size={26} />
						<span className="text-sm tracking-tight">BluCare+</span>
						<span className="text-subdued font-normal">· Built for India</span>
					</div>

					<div className="flex flex-wrap items-center justify-center gap-3">
						<motion.a
							whileTap={{ scale: 0.97 }}
							href="mailto:support@ragblucare.ai"
							className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-bg-surface border border-light text-secondary hover:text-primary hover:border-sage/35 transition-colors no-underline"
						>
							<Mail size={13} className="text-sage" />
							<span>support@ragblucare.ai</span>
						</motion.a>
						<motion.a
							whileTap={{ scale: 0.97 }}
							href="tel:+919403871129"
							className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-bg-surface border border-light text-secondary hover:text-primary hover:border-sage/35 transition-colors no-underline"
						>
							<Phone size={13} className="text-sage" />
							<span>+91 94038 71129</span>
						</motion.a>
					</div>

					<p className="text-subdued text-[11px]">© {new Date().getFullYear()} BluCare+</p>
				</motion.div>
			</div>
		</footer>
	);
};

export default Contact;
