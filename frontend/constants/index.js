// constants/index.js - BluCare+ Platform Data & Showcases

const workflowSteps = [
  { name: "Describe your symptoms", detail: "Start with what you feel and when it began." },
  { name: "Check for urgent signs", detail: "BluCare+ looks for signs that may need urgent attention." },
  { name: "Explore possible causes", detail: "Medical references help put your symptoms in context." },
  { name: "Review your next steps", detail: "Keep a summary of what to watch for and when to seek care." },
];

const coreIntelligence = [
  { name: "Urgent risk alerts", detail: "Recognize when a symptom needs prompt attention." },
  { name: "Nearby care", detail: "Find hospitals and ambulance contact details." },
  { name: "Health history", detail: "Revisit a previous conversation before your next appointment." },
  { name: "Anytime check-ins", detail: "Start a symptom check whenever a concern comes up." },
];

const storeInfo = {
	heading: "AI-Powered Healthcare Platform",
	description:
		"Providing intelligent symptom analysis, medical RAG, and emergency assistance powered by advanced medical AI systems.",
	contact: {
		phone: "+91 94038 71129",
		email: "support@ragblucare.ai",
	},
};

const openingHours = [
	{ label: "Availability", value: "24/7 AI Assistance" },
	{ label: "Emergency Support", value: "Real-Time Detection Enabled" },
	{ label: "Response Time", value: "Instant Analysis" },
];

const socials = [
	{
		name: "X (Twitter)",
		url: "https://x.com",
	},
	{
		name: "GitHub",
		url: "https://github.com",
	},
];

const architectureFeatures = [
	{
		id: 1,
		name: "Follow-Up Questions",
		image: "",
		title: "Understands First, Replies Second",
		description:
			"BluCare+ asks simple, relevant follow-up questions to understand your symptoms, duration, and health history before sharing any guidance.",
	},
	{
		id: 2,
		name: "Doctor-Guided Checks",
		image: "",
		title: "Backed by Trusted Medical Guidelines",
		description:
			"Using verified clinical references, the system gives clear, easy-to-read health summaries you can comfortably discuss with your family doctor.",
	},
	{
		id: 3,
		name: "Nearby Hospitals & 108",
		image: "",
		title: "Help When You Need It Most",
		description:
			"Quickly find nearby hospitals, clinics, and 108 ambulance support based on your symptoms so you can reach the right care without delay.",
	},
	{
		id: 4,
		name: "Clear Urgency Levels",
		image: "",
		title: "Know What To Do Next",
		description:
			"Clearly explains whether home care, an OPD clinic visit, or urgent casualty attention is recommended — in plain, everyday English.",
	},
];

export {
	workflowSteps,
	coreIntelligence,
	openingHours,
	storeInfo,
	socials,
	architectureFeatures,
};
