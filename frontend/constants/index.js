// constants/index.js - BluCare+ Platform Data & Showcases

const workflowSteps = [
	{
		name: "Symptom Check",
		country: "Step 1",
		detail: "Initial Check",
		price: "01",
	},
	{
		name: "Risk Evaluation",
		country: "Step 2",
		detail: "Care Review",
		price: "02",
	},
	{
		name: "Condition Match",
		country: "Step 3",
		detail: "Medical Evidence",
		price: "03",
	},
	{
		name: "Health Summary",
		country: "Step 4",
		detail: "Clear Next Steps",
		price: "04",
	},
];

const coreIntelligence = [
	{
		name: "Urgent Risk Alerts",
		country: "Safety",
		detail: "Always Active",
		price: "Live",
	},
	{
		name: "Hospital & Ambulance Finder",
		country: "GPS",
		detail: "Nearby Care",
		price: "SOS 108",
	},
	{
		name: "Saved Health History",
		country: "Private",
		detail: "Encrypted",
		price: "Protected",
	},
	{
		name: "24/7 Care Support",
		country: "India",
		detail: "Always Ready",
		price: "Active",
	},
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
