let currentPage = 'home';
let gameState = {
    phase: 'intro',
    currentQuestion: 0,
    score: 0,
    puzzleAnswer: ''
};
let currentAvatarData = "";

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    renderPosts();
    renderBlogs();
    renderProfile();
    initGame();
    initAdmin();
    initProfile();
    initModal();
    initPasswordModal();
});

function initNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            switchPage(page);
        });
    });

    document.querySelectorAll('[data-page]').forEach(el => {
        if (!el.classList.contains('nav-link')) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const page = el.dataset.page;
                if (page) switchPage(page);
            });
        }
    });

    document.getElementById('adminToggle').addEventListener('click', () => {
        openPasswordModal();
    });
}

function switchPage(page) {
    currentPage = page;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    const pageEl = document.getElementById(`page-${page}`);
    if (pageEl) pageEl.classList.add('active');
    
    document.querySelector(`.nav-link[data-page="${page}"]`)?.classList.add('active');

    if (page === 'game') {
        initGame();
    }
}

function renderPosts() {
    const container = document.getElementById('posts-container');
    container.innerHTML = posts.map(post => `
        <div class="post-card" data-post-id="${post.id}">
            ${renderPostImages(post)}
            <div class="post-content">
                <p class="post-text">${post.content}</p>
                <div class="post-meta">${post.date}</div>
            </div>
        </div>
    `).join('');
    
    container.querySelectorAll('.post-card').forEach(card => {
        card.addEventListener('click', () => {
            const postId = parseInt(card.dataset.postId);
            openPostModal(postId);
        });
    });

    const adminList = document.getElementById('admin-posts-list');
    adminList.innerHTML = posts.map(post => `
        <div class="admin-item" data-admin-post-id="${post.id}">
            <div class="admin-item-content">
                <strong>${post.date}</strong>
                <p>${post.content.substring(0, 50)}...</p>
            </div>
            <button class="btn-delete" onclick="event.stopPropagation(); deletePost(${post.id})">删除</button>
        </div>
    `).join('');

    adminList.querySelectorAll('.admin-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const postId = parseInt(item.dataset.adminPostId);
            openPostModal(postId);
        });
    });
}

function renderPostImages(post) {
    const images = post.images || (post.image ? [post.image] : []);
    if (images.length === 0) return '';
    
    if (images.length === 1) {
        return `<img src="${images[0]}" class="post-image" alt="">`;
    }
    
    return `
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px;">
            ${images.slice(0, 9).map(img => `
                <img src="${img}" style="width: 100%; aspect-ratio: 1; object-fit: cover;">
            `).join('')}
        </div>
    `;
}

function renderBlogs() {
    const container = document.getElementById('blog-container');
    container.innerHTML = blogs.map(blog => `
        <div class="blog-card" data-blog-id="${blog.id}">
            <h3 class="blog-title">${blog.title}</h3>
            <div class="blog-excerpt" style="color: var(--color-gray);">${blog.content.substring(0, 150)}...</div>
            <div class="post-meta">${blog.date}</div>
        </div>
    `).join('');

    container.querySelectorAll('.blog-card').forEach(card => {
        card.addEventListener('click', () => {
            const blogId = parseInt(card.dataset.blogId);
            openBlogModal(blogId);
        });
    });

    const adminList = document.getElementById('admin-blog-list');
    adminList.innerHTML = blogs.map(blog => `
        <div class="admin-item" data-admin-blog-id="${blog.id}">
            <div class="admin-item-content">
                <strong>${blog.title}</strong>
                <p>${blog.date}</p>
            </div>
            <button class="btn-delete" onclick="event.stopPropagation(); deleteBlog(${blog.id})">删除</button>
        </div>
    `).join('');

    adminList.querySelectorAll('.admin-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const blogId = parseInt(item.dataset.adminBlogId);
            openBlogModal(blogId);
        });
    });
}

function initGame() {
    gameState = { phase: 'intro', currentQuestion: 0, score: 0, puzzleAnswer: '' };
    renderGame();
}

function renderGame() {
    const container = document.getElementById('game-container');
    
    if (gameState.phase === 'intro') {
        container.innerHTML = `
            <div class="puzzle-container">
                <h3>欢迎来到验证环节</h3>
                <p class="puzzle-description">
                    这是一个为同频人设计的筛选器。<br><br>
                    你需要完成两轮验证：<br>
                    1. 8道关于 AI、GPU、加密货币的知识题（答对6题通过）<br>
                    2. 一个小型解谜游戏<br><br>
                    准备好了吗？
                </p>
                <button class="btn-primary" onclick="startQuiz()">开始</button>
            </div>
        `;
    } else if (gameState.phase === 'quiz') {
        const q = quizQuestions[gameState.currentQuestion];
        container.innerHTML = `
            <div class="quiz-question">
                <div class="question-number">问题 ${gameState.currentQuestion + 1} / ${quizQuestions.length}</div>
                <h3 class="question-text">${q.question}</h3>
                <div class="question-options">
                    ${q.options.map((opt, i) => `
                        <button class="option-btn" onclick="answerQuiz(${i})">${opt}</button>
                    `).join('')}
                </div>
            </div>
            <p style="text-align: center; color: var(--color-gray);">当前得分: ${gameState.score}</p>
        `;
    } else if (gameState.phase === 'quiz-failed') {
        container.innerHTML = `
            <div class="puzzle-container">
                <h3>很遗憾</h3>
                <p class="puzzle-description">
                    你答对了 ${gameState.score} 题，需要至少 6 题才能继续。<br><br>
                    也许这不是你的领域，没关系。
                </p>
                <button class="btn-secondary" onclick="initGame()">重新尝试</button>
            </div>
        `;
    } else if (gameState.phase === 'puzzle') {
        container.innerHTML = `
            <div class="puzzle-container">
                <h3>第二关：解谜</h3>
                <p class="puzzle-description">
                    你是一个 AI 研究员，找到了一串加密的字符。<br><br>
                    线索："第一个通过图灵测试的年份后两位 + 比特币创世区块年份后两位 + AI 的英文缩写小写"
                </p>
                <input type="text" id="puzzle-input" class="puzzle-input" placeholder="输入答案...">
                <button class="btn-primary" onclick="checkPuzzle()">验证</button>
            </div>
        `;
    } else if (gameState.phase === 'success') {
        recordVisitorSuccess();
        container.innerHTML = `
            <div class="success-container">
                <h3>恭喜！验证通过</h3>
                <p style="color: var(--color-gray); margin-bottom: 1rem;">你通过了所有筛选，很高兴认识同频的你。</p>
                <div class="contact-info">${contactInfo}</div>
                <button class="btn-secondary" onclick="switchPage('home')">返回首页</button>
            </div>
        `;
    }
}

function startQuiz() {
    gameState.phase = 'quiz';
    gameState.currentQuestion = 0;
    gameState.score = 0;
    renderGame();
}

function answerQuiz(index) {
    const q = quizQuestions[gameState.currentQuestion];
    if (index === q.correct) {
        gameState.score++;
    }

    gameState.currentQuestion++;
    
    if (gameState.currentQuestion >= quizQuestions.length) {
        if (gameState.score >= 6) {
            gameState.phase = 'puzzle';
        } else {
            gameState.phase = 'quiz-failed';
        }
    }
    
    renderGame();
}

function checkPuzzle() {
    const input = document.getElementById('puzzle-input').value.trim();
    if (input === '5009ai' || input === '5009AI') {
        gameState.phase = 'success';
        renderGame();
    } else {
        alert('答案不对，再想想？');
    }
}

function initAdmin() {
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            const targetPanel = document.getElementById(`admin-${tab.dataset.tab}`);
            targetPanel.classList.add('active');
            
            if (tab.dataset.tab === 'visitors') {
                renderVisitors();
            }
            if (tab.dataset.tab === 'profile') {
                renderProfile();
            }
        });
    });
    
    const addBlogBtn = document.getElementById('add-blog-btn');
    if (addBlogBtn) {
        addBlogBtn.addEventListener('click', addBlog);
    }
    
    const clearVisitorsBtn = document.getElementById('clear-visitors-btn');
    if (clearVisitorsBtn) {
        clearVisitorsBtn.addEventListener('click', clearVisitors);
    }
    
    const clearAllBtn = document.getElementById('clear-all-btn');
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', clearAllData);
    }
    
    const imageInput = document.getElementById('new-post-image-file');
    if (imageInput) {
        imageInput.addEventListener('change', handleImagePreview);
    }
}

let selectedImageDataList = [];

// 图片压缩函数
function compressImage(file, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            // 最大宽度限制在 800px
            const maxWidth = 800;
            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // 压缩质量设为 0.6
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
            callback(compressedDataUrl);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleImagePreview(event) {
    const files = Array.from(event.target.files);
    const maxFiles = 9;
    
    if (files.length + selectedImageDataList.length > maxFiles) {
        alert(`最多只能上传 ${maxFiles} 张图片`);
        return;
    }
    
    files.forEach((file, index) => {
        if (selectedImageDataList.length >= maxFiles) return;
        
        compressImage(file, function(compressedDataUrl) {
            selectedImageDataList.push(compressedDataUrl);
            renderImagePreviews();
        });
    });
    
    event.target.value = '';
}

function renderImagePreviews() {
    const previewDiv = document.getElementById('new-post-image-preview');
    previewDiv.innerHTML = selectedImageDataList.map((img, index) => `
        <div style="position: relative; display: inline-block;">
            <img src="${img}" style="width: 100px; height: 100px; object-fit: cover; border: 1px solid var(--color-pale-gray);">
            <button onclick="removeImage(${index})" style="position: absolute; top: 2px; right: 2px; background: var(--color-black); color: white; border: none; width: 20px; height: 20px; cursor: pointer; font-size: 12px; line-height: 1;">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    selectedImageDataList.splice(index, 1);
    renderImagePreviews();
}

function renderVisitors() {
    const container = document.getElementById('admin-visitors-list');
    const countEl = document.getElementById('visitor-count');
    
    countEl.textContent = `共 ${visitorRecords.length} 人通过验证`;
    
    if (visitorRecords.length === 0) {
        container.innerHTML = '<p style="color: var(--color-gray); text-align: center; padding: 2rem;">暂无访客记录</p>';
        return;
    }
    
    container.innerHTML = visitorRecords.map(record => `
        <div class="admin-item">
            <div class="admin-item-content">
                <p>✅ 验证通过</p>
                <p style="color: var(--color-gray); font-size: 0.9rem;">${record.time}</p>
            </div>
        </div>
    `).join('');
}

function clearVisitors() {
    if (confirm('确定要清空所有访客记录吗？')) {
        visitorRecords = [];
        saveData();
        renderVisitors();
    }
}

function addPost() {
    try {
        const content = document.getElementById('new-post-content').value.trim();
        
        if (!content) {
            alert('请输入内容');
            return;
        }

        const newPost = {
            id: Date.now(),
            content,
            images: [...selectedImageDataList],
            date: new Date().toISOString().split('T')[0]
        };

        posts.unshift(newPost);
        saveData();
        renderPosts();
        
        document.getElementById('new-post-content').value = '';
        document.getElementById('new-post-image-file').value = '';
        document.getElementById('new-post-image-preview').innerHTML = '';
        selectedImageDataList = [];
        
        alert('发布成功！');
    } catch (error) {
        alert('存储空间满了！图片无法保存，只保存文字内容！');
        
        const newPost = {
            id: Date.now(),
            content: document.getElementById('new-post-content').value.trim(),
            images: [],
            date: new Date().toISOString().split('T')[0]
        };
        
        posts.unshift(newPost);
        saveData();
        renderPosts();
        
        document.getElementById('new-post-content').value = '';
        document.getElementById('new-post-image-file').value = '';
        document.getElementById('new-post-image-preview').innerHTML = '';
        selectedImageDataList = [];
    }
}

function addBlog() {
    const title = document.getElementById('new-blog-title').value.trim();
    const content = document.getElementById('new-blog-content').innerHTML.trim();
    
    if (!title || !content) {
        alert('请输入标题和内容');
        return;
    }

    const newBlog = {
        id: Date.now(),
        title,
        content,
        date: new Date().toISOString().split('T')[0]
    };

    blogs.unshift(newBlog);
    saveData();
    renderBlogs();
    
    document.getElementById('new-blog-title').value = '';
    document.getElementById('new-blog-content').innerHTML = '';
    document.getElementById('new-blog-content').value = '';
}

function deletePost(id) {
    if (confirm('确定删除这条动态？')) {
        posts = posts.filter(p => p.id !== id);
        saveData();
        renderPosts();
    }
}

function deleteBlog(id) {
    if (confirm('确定删除这篇博客？')) {
        blogs = blogs.filter(b => b.id !== id);
        saveData();
        renderBlogs();
    }
}

function initModal() {
    const modal = document.getElementById('post-modal');
    const closeBtn = modal.querySelector('.modal-close');

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}

let currentCarouselIndex = 0;
let currentCarouselImages = [];

function openPostModal(postId) {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const modal = document.getElementById('post-modal');
    const modalBody = document.getElementById('modal-body');
    
    currentCarouselImages = post.images || (post.image ? [post.image] : []);
    currentCarouselIndex = 0;
    
    let contentHtml = '';
    if (currentCarouselImages.length > 0) {
        if (currentCarouselImages.length === 1) {
            contentHtml = `<img src="${currentCarouselImages[0]}" class="modal-image" alt="" style="max-height: 80vh; width: auto; display: block; margin: 0 auto;">`;
        } else {
            contentHtml = `
                <div class="carousel">
                    <div class="carousel-inner" id="carousel-inner">
                        ${currentCarouselImages.map((img, i) => `
                            <div class="carousel-item">
                                <img src="${img}" alt="">
                            </div>
                        `).join('')}
                    </div>
                    <button class="carousel-btn prev" onclick="carouselPrev()">‹</button>
                    <button class="carousel-btn next" onclick="carouselNext()">›</button>
                    <div class="carousel-dots">
                        ${currentCarouselImages.map((_, i) => `
                            <div class="carousel-dot ${i === 0 ? 'active' : ''}" onclick="goToSlide(${i})"></div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }

    modalBody.innerHTML = `
        <div class="modal-body-content">
            ${contentHtml}
            <p class="modal-text">${post.content}</p>
            <div class="modal-meta">${post.date}</div>
        </div>
    `;

    modal.classList.add('active');
    updateCarousel();
}

function updateCarousel() {
    const inner = document.getElementById('carousel-inner');
    if (inner) {
        inner.style.transform = `translateX(-${currentCarouselIndex * 100}%)`;
    }
    
    document.querySelectorAll('.carousel-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentCarouselIndex);
    });
}

function carouselPrev() {
    if (currentCarouselImages.length === 0) return;
    currentCarouselIndex = (currentCarouselIndex - 1 + currentCarouselImages.length) % currentCarouselImages.length;
    updateCarousel();
}

function carouselNext() {
    if (currentCarouselImages.length === 0) return;
    currentCarouselIndex = (currentCarouselIndex + 1) % currentCarouselImages.length;
    updateCarousel();
}

function goToSlide(index) {
    currentCarouselIndex = index;
    updateCarousel();
}

// 富文本编辑器命令
function execCmd(command, value = null) {
    document.execCommand(command, false, value);
    document.getElementById('new-blog-content').focus();
}

function closeModal() {
    const modal = document.getElementById('post-modal');
    modal.classList.remove('active');
}

function openBlogModal(blogId) {
    const blog = blogs.find(b => b.id === blogId);
    if (!blog) return;

    const modal = document.getElementById('post-modal');
    const modalBody = document.getElementById('modal-body');

    modalBody.innerHTML = `
        <div class="modal-body-content">
            <h2 style="margin-bottom: 1rem;">${blog.title}</h2>
            <div class="modal-text">${blog.content}</div>
            <div class="modal-meta">${blog.date}</div>
        </div>
    `;

    modal.classList.add('active');
}

function openPasswordModal() {
    const modal = document.getElementById('password-modal');
    const input = document.getElementById('admin-password-input');
    const error = document.getElementById('password-error');
    
    modal.classList.add('active');
    input.value = '';
    error.style.display = 'none';
    input.focus();
}

function closePasswordModal() {
    const modal = document.getElementById('password-modal');
    modal.classList.remove('active');
}

function initPasswordModal() {
    const passwordModal = document.getElementById('password-modal');
    const loginBtn = document.getElementById('admin-login-btn');
    const passwordInput = document.getElementById('admin-password-input');
    const passwordError = document.getElementById('password-error');
    
    passwordModal.querySelector('.modal-close').addEventListener('click', closePasswordModal);
    passwordModal.addEventListener('click', (e) => {
        if (e.target === passwordModal) {
            closePasswordModal();
        }
    });
    
    loginBtn.addEventListener('click', verifyPassword);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            verifyPassword();
        }
    });
}

function verifyPassword() {
    const input = document.getElementById('admin-password-input').value.trim();
    const error = document.getElementById('password-error');
    
    if (input === ADMIN_PASSWORD) {
        closePasswordModal();
        switchPage('admin');
    } else {
        error.style.display = 'block';
        input.value = '';
        input.focus();
    }
}

function recordVisitorSuccess() {
    const now = new Date();
    const record = {
        id: Date.now(),
        time: now.toLocaleString('zh-CN'),
        timestamp: now.getTime()
    };
    
    visitorRecords.unshift(record);
    saveData();
}

function clearAllData() {
    if (confirm('确定要清空所有数据（动态、博客、访客记录）吗？这将恢复到初始状态！')) {
        localStorage.clear();
        posts = JSON.parse(JSON.stringify(defaultPosts));
        blogs = JSON.parse(JSON.stringify(defaultBlogs));
        visitorRecords = [];
        profile = JSON.parse(JSON.stringify(defaultProfile));
        saveData();
        renderPosts();
        renderBlogs();
        renderVisitors();
        renderProfile();
        alert('所有数据已清空，已恢复初始状态！');
    }
}

// 渲染个人资料
function renderProfile() {
    // 更新首页
    const avatarEl = document.querySelector('.avatar');
    if (avatarEl) {
        if (profile.avatar) {
            avatarEl.innerHTML = `<img src="${profile.avatar}" style="width:100%;height:100%;object-fit:cover;">`;
        } else {
            avatarEl.textContent = profile.name.charAt(0);
        }
    }
    const titleEl = document.querySelector('.hero-title');
    if (titleEl) titleEl.textContent = profile.name;
    const descEl = document.querySelector('.hero-description');
    if (descEl) descEl.innerHTML = profile.bio.replace(/\n/g, '<br>');
    
    // 更新管理后台
    const avatarPreview = document.getElementById('current-avatar-preview');
    if (avatarPreview) avatarPreview.innerHTML = profile.avatar ? `<img src="${profile.avatar}" style="width:100%;height:100%;object-fit:cover;">` : profile.name.charAt(0);
    const nameInput = document.getElementById('profile-name');
    if (nameInput) nameInput.value = profile.name;
    const wechatInput = document.getElementById('profile-wechat');
    if (wechatInput) wechatInput.value = profile.wechat;
    const bioInput = document.getElementById('profile-bio');
    if (bioInput) bioInput.value = profile.bio;
}

// 初始化个人资料页面
function initProfile() {
    // 头像上传
    const avatarUpload = document.getElementById('avatar-upload');
    if (avatarUpload) {
        avatarUpload.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                compressImage(file, (compressedDataUrl) => {
                    currentAvatarData = compressedDataUrl;
                    const avatarPreview = document.getElementById('current-avatar-preview');
                    if (avatarPreview) {
                        avatarPreview.innerHTML = `<img src="${compressedDataUrl}" style="width:100%;height:100%;object-fit:cover;">`;
                    }
                });
            }
        });
    }
    
    // 保存头像
    const saveAvatarBtn = document.getElementById('save-avatar-btn');
    if (saveAvatarBtn) {
        saveAvatarBtn.addEventListener('click', () => {
            if (currentAvatarData) {
                profile.avatar = currentAvatarData;
                saveData();
                renderProfile();
                alert('头像保存成功！');
            } else {
                alert('请先上传头像！');
            }
        });
    }
    
    // 保存个人资料
    const saveProfileBtn = document.getElementById('save-profile-btn');
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            const nameInput = document.getElementById('profile-name');
            const wechatInput = document.getElementById('profile-wechat');
            const bioInput = document.getElementById('profile-bio');
            
            profile.name = nameInput.value;
            profile.wechat = wechatInput.value;
            profile.bio = bioInput.value;
            
            // 同时更新 contactInfo
            contactInfo = `WeChat: ${profile.wechat}`;
            
            saveData();
            renderProfile();
            alert('个人资料保存成功！');
        });
    }
}
