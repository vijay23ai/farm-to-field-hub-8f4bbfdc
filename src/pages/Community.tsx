import { useEffect, useState, useCallback } from "react";
import { Users, ArrowLeft, MessageCircle, FileText, Phone, BookOpen, Send, Loader2, Trash2, ExternalLink, Landmark, Sprout, CloudSun, Megaphone, ClipboardList, Mail, MapPin } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { User } from "@supabase/supabase-js";

interface Post {
  id: string;
  user_id: string;
  author_name: string;
  title: string;
  body: string;
  language: string;
  created_at: string;
  reply_count?: number;
}

interface Reply {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

const schemes = [
  {
    title: "PM-KISAN Samman Nidhi",
    description: "₹6,000 per year direct income support to farmer families, paid in 3 installments of ₹2,000.",
    link: "https://pmkisan.gov.in",
  },
  {
    title: "PM Fasal Bima Yojana (PMFBY)",
    description: "Crop insurance covering losses from drought, flood, pests and disease at very low premium.",
    link: "https://pmfby.gov.in",
  },
  {
    title: "Kisan Credit Card (KCC)",
    description: "Low-interest crop loans up to ₹3 lakh at 4% effective interest with timely repayment.",
    link: "https://www.india.gov.in/spotlight/kisan-credit-card-kcc-scheme",
  },
  {
    title: "Soil Health Card Scheme",
    description: "Free soil testing and a card with crop-wise fertilizer recommendations for your land.",
    link: "https://soilhealth.dac.gov.in",
  },
  {
    title: "PM Krishi Sinchayee Yojana",
    description: "Subsidies for drip and sprinkler irrigation — 'Har Khet Ko Pani, Per Drop More Crop'.",
    link: "https://pmksy.gov.in",
  },
  {
    title: "e-NAM (National Agriculture Market)",
    description: "Sell your produce online across mandis in India and get better prices.",
    link: "https://enam.gov.in",
  },
];

const guides = [
  {
    title: "Kharif Season Sowing Guide",
    description: "Best sowing times for paddy, cotton, maize and soybean after monsoon onset. Prepare land with the first rains and use certified seeds.",
  },
  {
    title: "Rabi Season Crop Planning",
    description: "Wheat, chickpea and mustard perform best when sown by mid-November. Ensure residual moisture or one light irrigation at sowing.",
  },
  {
    title: "Drip Irrigation Basics",
    description: "Save 40–60% water with drip systems. Government subsidy covers up to 90% for small farmers under PMKSY.",
  },
  {
    title: "Natural Pest Management",
    description: "Neem oil spray, pheromone traps and yellow sticky traps reduce chemical costs and protect beneficial insects.",
  },
  {
    title: "Post-Harvest Storage",
    description: "Dry grains to below 12% moisture, use hermetic bags or metal bins, and treat storage areas to avoid weevil losses.",
  },
  {
    title: "Soil Testing & Fertilizer Balance",
    description: "Test soil every 2 years. Balanced NPK based on the Soil Health Card cuts fertilizer cost and improves yield.",
  },
];

const helplines = [
  { name: "Kisan Call Center (All India)", number: "1800-180-1551", note: "Free, 24/7, in 22 languages" },
  { name: "PM-KISAN Helpline", number: "155261 / 011-24300606", note: "Installment & registration queries" },
  { name: "PMFBY Crop Insurance", number: "14447", note: "Claim and enrollment support" },
  { name: "Kisan Credit Card Info", number: "1800-180-1111", note: "Banking & loan assistance" },
];

const updates = [
  {
    title: "PM-KISAN Installment Schedule",
    date: "Sep 2026",
    description: "Next ₹2,000 installment expected soon. Complete e-KYC at pmkisan.gov.in to avoid delays.",
  },
  {
    title: "Monsoon Advisory",
    date: "Sep 2026",
    description: "IMD forecasts normal rainfall for the retreating monsoon. Plan Rabi land preparation and seed purchase early.",
  },
  {
    title: "PMFBY Enrollment Open",
    date: "Sep 2026",
    description: "Enroll Rabi crops for insurance before the season cutoff at your nearest bank or CSC center.",
  },
];

const languageLabels: Record<string, string> = {
  en: "English",
  te: "తెలుగు",
  hi: "हिन्दी",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  mr: "मराठी",
};

const complaintCopy = {
  en: {
    title: "Government complaint help", intro: "Choose the right official channel for your farming issue.",
    kcc: "Kisan Call Centre", kccDesc: "Free calls from any phone. Speak with agriculture experts in your local language about crop damage, seeds, or fertilizer.",
    cpgrams: "CPGRAMS — Government grievance portal", cpgramsDesc: "Register a complaint about a government department and receive a tracking number to follow its status.",
    pmkisan: "PM-Kisan support", pmkisanDesc: "For missed installments, registration, or e-KYC questions.",
    pmfby: "Crop insurance complaints", pmfbyDesc: "For PMFBY claim and enrollment support, use the official helpline or portal.",
    local: "Local agriculture support", localDesc: "For help with a specific farm or village, contact your block or district agriculture office, BDO, or Gram Panchayat. Ask for the local grievance officer for insurance claims.",
    app: "Kisan Suvidha app", appDesc: "Visit the official government site for farmer services and app information.",
    steps: "Before you file", documents: "Keep relevant documents nearby: Aadhaar, land records, bank passbook, and any scheme or claim papers.",
    details: "Describe the issue clearly, including crop, village, dates, and what help you need.", receipt: "For in-person complaints, ask for a received stamp or complaint number.",
    proof: "For seed or fertilizer quality complaints, keep the original shop bill as proof.",
    call: "Call 1800-180-1551", portal: "Open official portal", contacts: "Official contacts", useApp: "Visit official site",
  },
  te: {
    title: "ప్రభుత్వ ఫిర్యాదు సహాయం", intro: "మీ వ్యవసాయ సమస్యకు సరైన అధికారిక మార్గాన్ని ఎంచుకోండి.",
    kcc: "కిసాన్ కాల్ సెంటర్", kccDesc: "ఏ ఫోన్ నుంచైనా ఉచితంగా కాల్ చేయండి. పంట నష్టం, విత్తనాలు లేదా ఎరువుల సమస్యలపై మీ భాషలో నిపుణులతో మాట్లాడండి.",
    cpgrams: "CPGRAMS — ప్రభుత్వ ఫిర్యాదు పోర్టల్", cpgramsDesc: "ప్రభుత్వ శాఖపై ఫిర్యాదు నమోదు చేసి, స్థితిని తెలుసుకోవడానికి ట్రాకింగ్ నంబర్ పొందండి.",
    pmkisan: "PM-కిసాన్ సహాయం", pmkisanDesc: "వాయిదాలు, నమోదు లేదా ఈ-కేవైసీ సమస్యల కోసం.",
    pmfby: "పంట బీమా ఫిర్యాదులు", pmfbyDesc: "PMFBY క్లెయిమ్ మరియు నమోదు సహాయం కోసం అధికారిక హెల్ప్‌లైన్ లేదా పోర్టల్‌ను ఉపయోగించండి.",
    local: "స్థానిక వ్యవసాయ సహాయం", localDesc: "మీ పొలం లేదా గ్రామ సమస్యకు బ్లాక్ లేదా జిల్లా వ్యవసాయ కార్యాలయం, BDO లేదా గ్రామ పంచాయతీని సంప్రదించండి. బీమా క్లెయిమ్‌కు స్థానిక ఫిర్యాదు అధికారిని అడగండి.",
    app: "కిసాన్ సువిధ యాప్", appDesc: "రైతు సేవలు మరియు యాప్ వివరాల కోసం అధికారిక ప్రభుత్వ వెబ్‌సైట్‌ను సందర్శించండి.",
    steps: "ఫిర్యాదు చేసే ముందు", documents: "ఆధార్, భూమి పత్రాలు, బ్యాంకు పాస్‌బుక్, పథకం లేదా క్లెయిమ్ పత్రాలను సిద్ధంగా ఉంచండి.",
    details: "పంట, గ్రామం, తేదీలు, మీకు కావాల్సిన సహాయంతో సమస్యను స్పష్టంగా వివరించండి.", receipt: "కార్యాలయంలో ఫిర్యాదు ఇస్తే, స్వీకరణ ముద్ర లేదా ఫిర్యాదు నంబర్ అడగండి.",
    proof: "విత్తనాలు లేదా ఎరువుల నాణ్యత ఫిర్యాదుకు అసలు బిల్లు భద్రపరచండి.",
    call: "1800-180-1551కు కాల్ చేయండి", portal: "అధికారిక పోర్టల్ తెరవండి", contacts: "అధికారిక సంప్రదింపులు", useApp: "అధికారిక వెబ్‌సైట్ చూడండి",
  },
  hi: {
    title: "सरकारी शिकायत सहायता", intro: "अपनी खेती की समस्या के लिए सही सरकारी माध्यम चुनें।",
    kcc: "किसान कॉल सेंटर", kccDesc: "किसी भी फोन से मुफ्त कॉल करें। फसल नुकसान, बीज या खाद के बारे में अपनी भाषा में कृषि विशेषज्ञों से बात करें।",
    cpgrams: "CPGRAMS — सरकारी शिकायत पोर्टल", cpgramsDesc: "सरकारी विभाग के बारे में शिकायत दर्ज करें और स्थिति देखने के लिए ट्रैकिंग नंबर पाएं।",
    pmkisan: "पीएम-किसान सहायता", pmkisanDesc: "किस्त, पंजीकरण या ई-केवाईसी से जुड़ी समस्या के लिए।",
    pmfby: "फसल बीमा शिकायतें", pmfbyDesc: "PMFBY दावे और नामांकन सहायता के लिए आधिकारिक हेल्पलाइन या पोर्टल का उपयोग करें।",
    local: "स्थानीय कृषि सहायता", localDesc: "अपने खेत या गांव की समस्या के लिए ब्लॉक या जिला कृषि कार्यालय, BDO या ग्राम पंचायत से संपर्क करें। बीमा दावे के लिए स्थानीय शिकायत अधिकारी पूछें।",
    app: "किसान सुविधा ऐप", appDesc: "किसान सेवाओं और ऐप की जानकारी के लिए आधिकारिक सरकारी वेबसाइट देखें।",
    steps: "शिकायत दर्ज करने से पहले", documents: "आधार, जमीन के कागज, बैंक पासबुक और योजना या दावे के कागज साथ रखें।",
    details: "फसल, गांव, तारीख और जरूरी मदद बताकर समस्या साफ-साफ लिखें।", receipt: "कार्यालय में शिकायत देने पर प्राप्ति की मुहर या शिकायत नंबर लें।",
    proof: "बीज या खाद की गुणवत्ता की शिकायत के लिए दुकान की असली रसीद संभालकर रखें।",
    call: "1800-180-1551 पर कॉल करें", portal: "सरकारी पोर्टल खोलें", contacts: "आधिकारिक संपर्क", useApp: "आधिकारिक वेबसाइट देखें",
  },
  ta: {
    title: "அரசு புகார் உதவி", intro: "உங்கள் விவசாயப் பிரச்சினைக்கு சரியான அரசு வழியைத் தேர்ந்தெடுக்கவும்.",
    kcc: "கிசான் கால் சென்டர்", kccDesc: "எந்தத் தொலைபேசியிலிருந்தும் இலவசமாக அழைக்கலாம். பயிர் சேதம், விதை அல்லது உரம் குறித்து உங்கள் மொழியில் நிபுணர்களிடம் பேசலாம்.",
    cpgrams: "CPGRAMS — அரசு குறைதீர் தளம்", cpgramsDesc: "அரசுத் துறைக்கு புகார் பதிவு செய்து, நிலையை அறிய கண்காணிப்பு எண்ணைப் பெறுங்கள்.",
    pmkisan: "PM-கிசான் உதவி", pmkisanDesc: "தவறிய தவணை, பதிவு அல்லது e-KYC கேள்விகளுக்கு.",
    pmfby: "பயிர்க் காப்பீட்டு புகார்கள்", pmfbyDesc: "PMFBY கோரிக்கை மற்றும் பதிவு உதவிக்கு அதிகாரப்பூர்வ உதவி எண்ணையோ தளத்தையோ பயன்படுத்தவும்.",
    local: "உள்ளூர் வேளாண்மை உதவி", localDesc: "உங்கள் நிலம் அல்லது கிராமப் பிரச்சினைக்கு வட்டார அல்லது மாவட்ட வேளாண்மை அலுவலகம், BDO அல்லது கிராமப் பஞ்சாயத்தை அணுகவும். காப்பீட்டுக்கு உள்ளூர் குறைதீர் அலுவலரைக் கேளுங்கள்.",
    app: "கிசான் சுவிதா செயலி", appDesc: "விவசாயி சேவைகள் மற்றும் செயலி விவரங்களுக்கு அதிகாரப்பூர்வ அரசு தளத்தைப் பாருங்கள்.",
    steps: "புகார் அளிக்கும் முன்", documents: "ஆதார், நில ஆவணங்கள், வங்கிப் புத்தகம், திட்டம் அல்லது கோரிக்கை ஆவணங்களைத் தயாராக வைத்திருங்கள்.",
    details: "பயிர், கிராமம், தேதிகள் மற்றும் தேவையான உதவியைத் தெளிவாகக் குறிப்பிடுங்கள்.", receipt: "அலுவலகத்தில் புகார் அளித்தால் பெற்றுக்கொண்ட முத்திரை அல்லது புகார் எண்ணைக் கேளுங்கள்.",
    proof: "விதை அல்லது உரத் தரம் குறித்த புகாருக்கு அசல் கடை ரசீதைப் பாதுகாத்து வையுங்கள்.",
    call: "1800-180-1551 அழைக்கவும்", portal: "அதிகாரப்பூர்வ தளத்தைத் திறக்கவும்", contacts: "அதிகாரப்பூர்வ தொடர்புகள்", useApp: "அதிகாரப்பூர்வ தளத்தைப் பாருங்கள்",
  },
  kn: {
    title: "ಸರ್ಕಾರಿ ದೂರು ಸಹಾಯ", intro: "ನಿಮ್ಮ ಕೃಷಿ ಸಮಸ್ಯೆಗೆ ಸರಿಯಾದ ಅಧಿಕೃತ ಮಾರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    kcc: "ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್", kccDesc: "ಯಾವುದೇ ಫೋನ್‌ನಿಂದ ಉಚಿತವಾಗಿ ಕರೆ ಮಾಡಿ. ಬೆಳೆ ನಷ್ಟ, ಬೀಜ ಅಥವಾ ಗೊಬ್ಬರದ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ತಜ್ಞರೊಂದಿಗೆ ಮಾತನಾಡಿ.",
    cpgrams: "CPGRAMS — ಸರ್ಕಾರಿ ದೂರು ಪೋರ್ಟಲ್", cpgramsDesc: "ಸರ್ಕಾರಿ ಇಲಾಖೆಗೆ ದೂರು ದಾಖಲಿಸಿ, ಸ್ಥಿತಿಯನ್ನು ತಿಳಿಯಲು ಟ್ರ್ಯಾಕಿಂಗ್ ಸಂಖ್ಯೆಯನ್ನು ಪಡೆಯಿರಿ.",
    pmkisan: "PM-ಕಿಸಾನ್ ಸಹಾಯ", pmkisanDesc: "ಕಂತು, ನೋಂದಣಿ ಅಥವಾ e-KYC ಸಮಸ್ಯೆಗಳಿಗಾಗಿ.",
    pmfby: "ಬೆಳೆ ವಿಮೆ ದೂರುಗಳು", pmfbyDesc: "PMFBY ಕ್ಲೇಮ್ ಮತ್ತು ನೋಂದಣಿ ಸಹಾಯಕ್ಕಾಗಿ ಅಧಿಕೃತ ಸಹಾಯವಾಣಿ ಅಥವಾ ಪೋರ್ಟಲ್ ಬಳಸಿ.",
    local: "ಸ್ಥಳೀಯ ಕೃಷಿ ನೆರವು", localDesc: "ನಿಮ್ಮ ಹೊಲ ಅಥವಾ ಗ್ರಾಮದ ಸಮಸ್ಯೆಗೆ ತಾಲ್ಲೂಕು ಅಥವಾ ಜಿಲ್ಲಾ ಕೃಷಿ ಕಚೇರಿ, BDO ಅಥವಾ ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ. ವಿಮೆಗೆ ಸ್ಥಳೀಯ ದೂರು ಅಧಿಕಾರಿಯನ್ನು ವಿಚಾರಿಸಿ.",
    app: "ಕಿಸಾನ್ ಸುವಿಧಾ ಆ್ಯಪ್", appDesc: "ರೈತರ ಸೇವೆಗಳು ಮತ್ತು ಆ್ಯಪ್ ಮಾಹಿತಿಗಾಗಿ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ತಾಣಕ್ಕೆ ಭೇಟಿ ನೀಡಿ.",
    steps: "ದೂರು ಸಲ್ಲಿಸುವ ಮೊದಲು", documents: "ಆಧಾರ್, ಭೂ ದಾಖಲೆಗಳು, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ ಮತ್ತು ಯೋಜನೆ ಅಥವಾ ಕ್ಲೇಮ್ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.",
    details: "ಬೆಳೆ, ಗ್ರಾಮ, ದಿನಾಂಕಗಳು ಮತ್ತು ಬೇಕಾದ ಸಹಾಯವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತಿಳಿಸಿ.", receipt: "ಕಚೇರಿಯಲ್ಲಿ ದೂರು ನೀಡಿದರೆ ಸ್ವೀಕೃತಿ ಮುದ್ರೆ ಅಥವಾ ದೂರು ಸಂಖ್ಯೆಯನ್ನು ಕೇಳಿ.",
    proof: "ಬೀಜ ಅಥವಾ ಗೊಬ್ಬರದ ಗುಣಮಟ್ಟದ ದೂರಿಗೆ ಮೂಲ ಅಂಗಡಿ ಬಿಲ್ ಉಳಿಸಿಕೊಳ್ಳಿ.",
    call: "1800-180-1551 ಕರೆ ಮಾಡಿ", portal: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ", contacts: "ಅಧಿಕೃತ ಸಂಪರ್ಕಗಳು", useApp: "ಅಧಿಕೃತ ತಾಣಕ್ಕೆ ಭೇಟಿ ನೀಡಿ",
  },
  mr: {
    title: "सरकारी तक्रार मदत", intro: "तुमच्या शेतीच्या समस्येसाठी योग्य सरकारी मार्ग निवडा.",
    kcc: "किसान कॉल सेंटर", kccDesc: "कोणत्याही फोनवरून विनामूल्य कॉल करा. पीक नुकसान, बियाणे किंवा खताबद्दल आपल्या भाषेत तज्ज्ञांशी बोला.",
    cpgrams: "CPGRAMS — सरकारी तक्रार पोर्टल", cpgramsDesc: "सरकारी विभागाकडे तक्रार नोंदवा आणि स्थिती पाहण्यासाठी ट्रॅकिंग क्रमांक मिळवा.",
    pmkisan: "पीएम-किसान मदत", pmkisanDesc: "हप्ता, नोंदणी किंवा ई-केवायसीच्या प्रश्नांसाठी.",
    pmfby: "पीक विमा तक्रारी", pmfbyDesc: "PMFBY दावा आणि नोंदणीसाठी अधिकृत हेल्पलाइन किंवा पोर्टल वापरा.",
    local: "स्थानिक कृषी मदत", localDesc: "शेत किंवा गावाच्या समस्येसाठी तालुका किंवा जिल्हा कृषी कार्यालय, BDO किंवा ग्रामपंचायतीशी संपर्क साधा. विम्यासाठी स्थानिक तक्रार अधिकाऱ्याची माहिती घ्या.",
    app: "किसान सुविधा अॅप", appDesc: "शेतकरी सेवा आणि अॅपच्या माहितीसाठी अधिकृत सरकारी संकेतस्थळाला भेट द्या.",
    steps: "तक्रार करण्यापूर्वी", documents: "आधार, जमीन कागदपत्रे, बँक पासबुक आणि योजना किंवा दाव्याची कागदपत्रे जवळ ठेवा.",
    details: "पीक, गाव, तारखा आणि आवश्यक मदत स्पष्टपणे लिहा.", receipt: "कार्यालयात तक्रार दिल्यास पोचपावतीचा शिक्का किंवा तक्रार क्रमांक मागा.",
    proof: "बियाणे किंवा खताच्या गुणवत्तेच्या तक्रारीसाठी मूळ दुकानाची पावती जपून ठेवा.",
    call: "1800-180-1551 वर कॉल करा", portal: "अधिकृत पोर्टल उघडा", contacts: "अधिकृत संपर्क", useApp: "अधिकृत संकेतस्थळ पाहा",
  },
} as const;

const Community = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [openPost, setOpenPost] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, Reply[]>>({});
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const complaint = complaintCopy[language as keyof typeof complaintCopy] || complaintCopy.en;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadPosts = useCallback(async () => {
    setLoadingPosts(true);
    setPostsError(false);
    const { data: postsData, error } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      setPostsError(true);
      setLoadingPosts(false);
      toast({ title: "Could not load the forum", description: "Please check your connection and try again.", variant: "destructive" });
      return;
    }
    const { data: replyCounts, error: countError } = await supabase.from("community_replies").select("post_id");
    if (countError) {
      setPostsError(true);
      setLoadingPosts(false);
      toast({ title: "Could not load replies", description: "Please try again in a moment.", variant: "destructive" });
      return;
    }
    const counts: Record<string, number> = {};
    (replyCounts || []).forEach((r) => {
      counts[r.post_id] = (counts[r.post_id] || 0) + 1;
    });
    setPosts((postsData || []).map((p) => ({ ...p, reply_count: counts[p.id] || 0 })));
    setLoadingPosts(false);
  }, [toast]);

  useEffect(() => {
    if (user) loadPosts();
    else setLoadingPosts(false);
  }, [user, loadPosts]);

  const authorName = () =>
    (user?.user_metadata?.full_name as string) || user?.email?.split("@")[0] || "Farmer";

  const handlePost = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!title.trim() || !body.trim()) {
      toast({ title: "Missing details", description: "Please add a title and your question.", variant: "destructive" });
      return;
    }
    setPosting(true);
    const { error } = await supabase.from("community_posts").insert({
      user_id: user.id,
      author_name: authorName(),
      title: title.trim().slice(0, 150),
      body: body.trim().slice(0, 2000),
      language,
    });
    setPosting(false);
    if (error) {
      toast({ title: "Could not post", description: "Please try again.", variant: "destructive" });
      return;
    }
    setTitle("");
    setBody("");
    toast({ title: "Posted!", description: "Your question is now visible to the community." });
    loadPosts();
  };

  const loadReplies = async (postId: string) => {
    const { data, error } = await supabase
      .from("community_replies")
      .select("*")
      .eq("post_id", postId)
      .order("created_at", { ascending: true });
    if (error) {
      toast({ title: "Could not load replies", description: "Please try again in a moment.", variant: "destructive" });
      return;
    }
    setReplies((prev) => ({ ...prev, [postId]: data || [] }));
  };

  const toggleReplies = async (postId: string) => {
    if (openPost === postId) {
      setOpenPost(null);
      return;
    }
    setOpenPost(postId);
    await loadReplies(postId);
  };

  const handleReply = async (postId: string) => {
    if (!user || !replyText.trim()) return;
    setReplying(true);
    const { error } = await supabase.from("community_replies").insert({
      post_id: postId,
      user_id: user.id,
      author_name: authorName(),
      body: replyText.trim().slice(0, 1000),
    });
    setReplying(false);
    if (error) {
      toast({ title: "Could not reply", description: "Please try again.", variant: "destructive" });
      return;
    }
    setReplyText("");
    await loadReplies(postId);
    setOpenPost(postId);
    await loadPosts();
  };

  const deletePost = async (postId: string) => {
    const { error } = await supabase.from("community_posts").delete().eq("id", postId);
    if (error) {
      toast({ title: "Could not delete post", description: "Please try again.", variant: "destructive" });
      return;
    }
    await loadPosts();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>

          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-foreground font-display">Farmer Community</h1>
                <p className="text-muted-foreground">Ask questions, share experience, and access government schemes</p>
              </div>
            </div>

            <Tabs defaultValue="forum" className="w-full">
              <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 mb-8 h-auto">
                <TabsTrigger value="forum" className="gap-1.5">
                  <MessageCircle className="w-4 h-4 hidden sm:block" /> Forum
                </TabsTrigger>
                <TabsTrigger value="schemes" className="gap-1.5">
                  <Landmark className="w-4 h-4 hidden sm:block" /> Schemes
                </TabsTrigger>
                <TabsTrigger value="guides" className="gap-1.5">
                  <BookOpen className="w-4 h-4 hidden sm:block" /> Guides
                </TabsTrigger>
                <TabsTrigger value="help" className="gap-1.5">
                  <Phone className="w-4 h-4 hidden sm:block" /> Helpline
                </TabsTrigger>
                <TabsTrigger value="complaints" className="gap-1.5">
                  <ClipboardList className="w-4 h-4 hidden sm:block" /> Complaints
                </TabsTrigger>
              </TabsList>

              {/* ===== FORUM ===== */}
              <TabsContent value="forum">
                {!user ? (
                  <div className="bg-card rounded-2xl border border-border p-10 text-center">
                    <MessageCircle className="w-10 h-10 text-primary mx-auto mb-3" />
                    <h3 className="text-lg font-semibold mb-2">Join the conversation</h3>
                    <p className="text-muted-foreground mb-4">Sign in to read and post questions in the farmer forum.</p>
                    <Button onClick={() => navigate("/auth")}>Sign In to Continue</Button>
                  </div>
                ) : (
                  <>
                    {/* New post */}
                    <div className="bg-card rounded-2xl border border-border p-5 mb-8">
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Sprout className="w-4 h-4 text-primary" /> Ask the Community
                      </h3>
                      <div className="space-y-3">
                        <Input
                          placeholder="Title — e.g. Best fertilizer for cotton in black soil?"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          maxLength={150}
                        />
                        <Textarea
                          placeholder="Describe your question or share your experience..."
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          rows={3}
                          maxLength={2000}
                        />
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-xs text-muted-foreground">
                            Posting in {languageLabels[language] || "English"} — change language from the header
                          </p>
                          <Button onClick={handlePost} disabled={posting} className="gap-2">
                            {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            Post
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Posts list */}
                    {loadingPosts ? (
                      <div className="flex justify-center py-10">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      </div>
                    ) : postsError ? (
                      <div className="bg-card rounded-xl border border-border p-8 text-center">
                        <p className="text-muted-foreground mb-4">The forum could not be loaded.</p>
                        <Button variant="outline" onClick={loadPosts}>Try again</Button>
                      </div>
                    ) : posts.length === 0 ? (
                      <div className="bg-card rounded-2xl border border-border p-10 text-center">
                        <p className="text-muted-foreground">No questions yet — be the first to ask!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {posts.map((post) => (
                          <div key={post.id} className="bg-card rounded-2xl border border-border p-5">
                            <div className="flex justify-between items-start gap-3 mb-2">
                              <div>
                                <h3 className="font-semibold text-foreground">{post.title}</h3>
                                <p className="text-xs text-muted-foreground">
                                  {post.author_name} · {new Date(post.created_at).toLocaleDateString()} · {languageLabels[post.language] || post.language}
                                </p>
                              </div>
                              {user.id === post.user_id && (
                                <Button variant="ghost" size="icon" onClick={() => deletePost(post.id)} aria-label="Delete post">
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap mb-3">{post.body}</p>
                            <Button variant="outline" size="sm" onClick={() => toggleReplies(post.id)} className="gap-2">
                              <MessageCircle className="w-3.5 h-3.5" />
                              {post.reply_count || 0} Replies
                            </Button>

                            {openPost === post.id && (
                              <div className="mt-4 border-t border-border pt-4 space-y-3">
                                {(replies[post.id] || []).map((r) => (
                                  <div key={r.id} className="bg-accent/40 rounded-xl p-3">
                                    <p className="text-xs text-muted-foreground mb-1">
                                      {r.author_name} · {new Date(r.created_at).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap">{r.body}</p>
                                  </div>
                                ))}
                                <div className="flex gap-2">
                                  <Input
                                    placeholder="Write a helpful reply..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    maxLength={1000}
                                  />
                                  <Button size="icon" onClick={() => handleReply(post.id)} disabled={replying} aria-label="Send reply">
                                    {replying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </TabsContent>

              {/* ===== SCHEMES ===== */}
              <TabsContent value="schemes">
                <div className="grid md:grid-cols-2 gap-4">
                  {schemes.map((s) => (
                    <a
                      key={s.title}
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-card rounded-xl border border-border p-5 hover:shadow-lg transition-all hover:-translate-y-1 block"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Landmark className="w-5 h-5 text-primary" />
                        </div>
                        <ExternalLink className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{s.title}</h3>
                      <p className="text-sm text-muted-foreground">{s.description}</p>
                    </a>
                  ))}
                </div>
              </TabsContent>

              {/* ===== GUIDES ===== */}
              <TabsContent value="guides">
                <div className="grid md:grid-cols-2 gap-4">
                  {guides.map((g) => (
                    <div key={g.title} className="bg-card rounded-xl border border-border p-5">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-1">{g.title}</h3>
                      <p className="text-sm text-muted-foreground">{g.description}</p>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* ===== HELPLINE ===== */}
              <TabsContent value="help">
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <Phone className="w-5 h-5 text-primary" /> Expert Helplines
                    </h2>
                    <div className="space-y-4">
                      {helplines.map((h) => (
                        <div key={h.name} className="bg-primary/5 rounded-xl p-4">
                          <h3 className="font-semibold text-foreground mb-1">{h.name}</h3>
                          <a href={`tel:${h.number.split(" ")[0].replace(/\D/g, "")}`} className="text-xl font-bold text-primary mb-1 block">
                            {h.number}
                          </a>
                          <p className="text-sm text-muted-foreground">{h.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <Megaphone className="w-5 h-5 text-primary" /> Latest Updates
                    </h2>
                    <div className="space-y-4">
                      {updates.map((u, i) => (
                        <div key={i} className="border-b border-border pb-4 last:border-0 last:pb-0">
                          <div className="flex justify-between items-start mb-1">
                            <h3 className="font-medium text-foreground">{u.title}</h3>
                            <span className="text-xs text-muted-foreground">{u.date}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{u.description}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 bg-accent/40 rounded-xl p-4 flex items-start gap-3">
                      <CloudSun className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">
                        For weather-based crop advice, ask the AgriPath AI assistant or the Robo on the home page.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* ===== COMPLAINT HELP ===== */}
              <TabsContent value="complaints">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-foreground">{complaint.title}</h2>
                  <p className="text-muted-foreground mt-1">{complaint.intro}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-card rounded-xl border border-border p-5">
                    <Phone className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.kcc}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{complaint.kccDesc}</p>
                    <a href="tel:18001801551" className="text-primary font-semibold">{complaint.call}</a>
                  </div>
                  <div className="bg-card rounded-xl border border-border p-5">
                    <ExternalLink className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.cpgrams}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{complaint.cpgramsDesc}</p>
                    <a href="https://pgportal.gov.in/" target="_blank" rel="noopener noreferrer" className="text-primary font-semibold">{complaint.portal}</a>
                  </div>
                  <div className="bg-card rounded-xl border border-border p-5">
                    <Landmark className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.pmkisan}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{complaint.pmkisanDesc}</p>
                    <p className="text-primary font-semibold">155261 · 011-24300606</p>
                    <a href="https://fw.pmkisan.gov.in/Contacts.aspx" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline underline-offset-4">{complaint.contacts}</a>
                  </div>
                  <div className="bg-card rounded-xl border border-border p-5">
                    <FileText className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.pmfby}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{complaint.pmfbyDesc}</p>
                    <p className="text-primary font-semibold">14447</p>
                    <a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline underline-offset-4">{complaint.portal}</a>
                  </div>
                  <div className="bg-card rounded-xl border border-border p-5">
                    <MapPin className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.local}</h3>
                    <p className="text-sm text-muted-foreground">{complaint.localDesc}</p>
                  </div>
                  <div className="bg-card rounded-xl border border-border p-5">
                    <Sprout className="w-5 h-5 text-primary mb-3" />
                    <h3 className="font-semibold mb-1">{complaint.app}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{complaint.appDesc}</p>
                    <a href="https://kisansuvidha.gov.in/" target="_blank" rel="noopener noreferrer" className="text-primary font-semibold">{complaint.useApp}</a>
                  </div>
                </div>
                <div className="mt-6 border-t border-border pt-5">
                  <h3 className="font-semibold flex items-center gap-2 mb-3"><ClipboardList className="w-4 h-4 text-primary" />{complaint.steps}</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                    <li>{complaint.documents}</li>
                    <li>{complaint.details}</li>
                    <li>{complaint.receipt}</li>
                    <li>{complaint.proof}</li>
                  </ul>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Community;
