const iemjeeEnquiry = {
    button: "Ask about IEM B.Tech",
    heading: "IEM B.Tech counselling enquiry",
    introduction: "Ask Akash Talks about IEMJEE, eligibility or campus and branch choices for the 2027 intake.",
    bengali: "দ্বাদশ শ্রেণির পড়ুয়া ও ড্রপাররা বাংলায় ভর্তি নিয়ে প্রশ্ন করতে পারেন।",
};

const mbaEnquiry = {
    button: "Ask about IEM MBA",
    heading: "IEM Kolkata MBA counselling enquiry",
    introduction: "Ask Akash Talks about IEM Kolkata MBA eligibility, fees or the application process.",
};

export function getGuideEnquiry(path: string | undefined): {
    button: string;
    heading: string;
    introduction: string;
    bengali?: string;
} | undefined {
    if (path === "/iem/exams/iemjee") return iemjeeEnquiry;
    if (path === "/guides/mba-iem-uem") return mbaEnquiry;
}
