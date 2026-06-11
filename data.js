const defaultPosts = [
    {
        id: 1,
        content: "AI 时代，什么是真正的稀缺品？不是算法，不是算力，是真实的人类连接。",
        image: "",
        date: "2026-06-01"
    },
    {
        id: 2,
        content: "看懂趋势，才看得清人。当你能预判一个行业的走向，你就能预判一个人的未来。",
        image: "",
        date: "2026-05-28"
    },
    {
        id: 3,
        content: "亲密关系从来不是找到一个完美的人，而是找到一个愿意和你一起成长的人。",
        image: "",
        date: "2026-05-25"
    }
];

const defaultBlogs = [
    {
        id: 1,
        title: "从加州瘦马看中国市场的机会",
        content: "2026年，福布斯报道了一个现象：AI热潮催生了一批\"高端伴游\"，为硅谷nerd提供性、关注和智力共鸣的混合体验...",
        date: "2026-06-05"
    },
    {
        id: 2,
        title: "真实人类联系将成为新奢侈品",
        content: "当人困于AI工作压力，对炫耀性消费无感时，真实的人类联系将变得极度稀有...",
        date: "2026-06-02"
    }
];

const quizQuestions = [
    {
        question: "Transformer 架构中，自注意力机制的核心公式是？",
        options: [
            "Attention(Q,K,V) = softmax(QK^T/√d_k)V",
            "Attention(Q,K,V) = sigmoid(QK^T)V",
            "Attention(Q,K,V) = Q·K·V",
            "Attention(Q,K,V) = max(Q,K,V)"
        ],
        correct: 0
    },
    {
        question: "NVIDIA H100 相比 A100，主要提升在哪个计算精度？",
        options: [
            "FP32",
            "FP16",
            "FP8",
            "INT8"
        ],
        correct: 2
    },
    {
        question: "比特币的区块大小限制是多少？",
        options: [
            "1MB",
            "2MB",
            "4MB",
            "8MB"
        ],
        correct: 0
    },
    {
        question: "以下哪个不是大语言模型？",
        options: [
            "GPT-4",
            "Claude 3",
            "Stable Diffusion",
            "Llama 3"
        ],
        correct: 2
    },
    {
        question: "以太坊的共识机制从 PoW 转为 PoS 是在哪个升级？",
        options: [
            "London",
            "Merge",
            "Shanghai",
            "Cancun"
        ],
        correct: 1
    },
    {
        question: "CUDA 是哪家公司推出的并行计算平台？",
        options: [
            "AMD",
            "Intel",
            "NVIDIA",
            "Google"
        ],
        correct: 2
    },
    {
        question: "RLHF 中的 HF 代表什么？",
        options: [
            "High Frequency",
            "Human Feedback",
            "Hyper Fast",
            "Hidden Feature"
        ],
        correct: 1
    },
    {
        question: "Zero-Knowledge Proof（零知识证明）的核心特性是？",
        options: [
            "证明者知道答案但不透露答案本身",
            "证明速度为零",
            "不需要验证者",
            "完全匿名"
        ],
        correct: 0
    }
];

const contactInfo = "WeChat: sabrina00-zl";
const ADMIN_PASSWORD = "rena123"; // 在这里修改你的管理密码

const defaultProfile = {
    name: "Rena",
    avatar: "",
    wechat: "sabrina00-zl",
    bio: "社会学硕士 · 曾任央企战略 · dating田野调查样本大户\n比较文学研究"
};

let posts = JSON.parse(localStorage.getItem('ruina_posts')) || defaultPosts;
let blogs = JSON.parse(localStorage.getItem('ruina_blogs')) || defaultBlogs;
let visitorRecords = JSON.parse(localStorage.getItem('ruina_visitors')) || [];
let profile = JSON.parse(localStorage.getItem('ruina_profile')) || defaultProfile;

function saveData() {
    localStorage.setItem('ruina_posts', JSON.stringify(posts));
    localStorage.setItem('ruina_blogs', JSON.stringify(blogs));
    localStorage.setItem('ruina_visitors', JSON.stringify(visitorRecords));
    localStorage.setItem('ruina_profile', JSON.stringify(profile));
}
