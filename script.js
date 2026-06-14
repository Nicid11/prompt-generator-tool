// State Management
const appState = {
    selectedAI: 'chatgpt',
    selectedCategory: '',
    selectedTones: [],
    currentPrompt: null,
    library: JSON.parse(localStorage.getItem('promptLibrary')) || [],
    templates: []
};

// AI Model Templates
const aiPromptTemplates = {
    chatgpt: {
        structure: `You are an expert {expertise}. Your task is to {task}.\n\nContext:\n{context}\n\nRequirements:\n{requirements}\n\nPlease provide a {output_type} response that is {tone}.`,
        examples: [
            "ChatGPT: Conversational AI expert",
            "ChatGPT: Content creator assistant",
            "ChatGPT: Code generation"
        ]
    },
    midjourney: {
        structure: `{subject}, {style}, {mood}, {quality}, {composition}, {lighting}, {camera}, --ar {aspect} --q 2`,
        examples: [
            "A serene mountain landscape, oil painting style",
            "Cyberpunk city street, neon lights, cinematic"
        ]
    },
    dalle: {
        structure: `Generate an image of: {description}. Style: {style}. Quality: {quality}. Composition: {composition}`,
        examples: [
            "A futuristic robot",
            "Abstract art with vibrant colors"
        ]
    },
    stable: {
        structure: `{subject}, {style}, {quality}, {mood}, detailed, professional, {lighting}, {camera}, trending on artstation`,
        examples: [
            "Beautiful sunset landscape",
            "Character portrait, digital art"
        ]
    },
    claude: {
        structure: `You are an assistant specialized in {specialty}.\n\nTask: {task}\n\nApproach this by:\n1. {step1}\n2. {step2}\n3. {step3}\n\nProvide detailed analysis.`,
        examples: [
            "Claude: Analysis and research",
            "Claude: Technical writing"
        ]
    },
    gemini: {
        structure: `Create a {type} about {topic}.\n\nKey points to cover:\n{points}\n\nTone: {tone}\nLength: {length}\nFormat: {format}`,
        examples: [
            "Gemini: Blog post generator",
            "Gemini: Email drafting"
        ]
    }
};

// Category Expertise
const categoryExpertise = {
    business: "business strategist specializing in {subcategory}",
    creative: "creative writing expert in {subcategory}",
    coding: "experienced software developer proficient in {subcategory}",
    productivity: "productivity coach and time management expert",
    education: "educational consultant and subject matter expert",
    design: "professional designer with expertise in {subcategory}",
    seo: "SEO specialist and content marketer",
    analysis: "data analyst and business intelligence expert",
    medical: "medical professional with expertise in {subcategory}",
    legal: "legal expert specializing in {subcategory}",
    sales: "sales expert and conversion optimizer",
    custom: "specialist"
};

// Templates Library
const templatesLibrary = [
    {
        id: 1,
        icon: "📝",
        title: "Product Description",
        description: "Generate compelling product descriptions that convert",
        category: "business",
        tags: ["ecommerce", "sales", "marketing"],
        template: "Create a compelling product description for {product_name} that highlights {key_features} and appeals to {target_audience}. The tone should be {tone}."
    },
    {
        id: 2,
        icon: "✍️",
        title: "Blog Post Outline",
        description: "Generate structured blog post outlines",
        category: "creative",
        tags: ["writing", "content", "seo"],
        template: "Create a detailed blog post outline for: {topic}. Target audience: {audience}. Word count: {word_count}. Include introduction, {num_sections} main sections, and conclusion."
    },
    {
        id: 3,
        icon: "💻",
        title: "Code Documentation",
        description: "Generate clear code documentation",
        category: "coding",
        tags: ["development", "documentation", "technical"],
        template: "Generate documentation for this {language} function/class: {code}. Include: purpose, parameters, return value, and usage examples."
    },
    {
        id: 4,
        icon: "🎨",
        title: "Image Generation",
        description: "Create detailed visual prompts for image generators",
        category: "design",
        tags: ["art", "midjourney", "dall-e"],
        template: "Create a detailed Midjourney prompt for: {concept}. Style: {art_style}. Mood: {mood}. Include composition, lighting, and quality parameters."
    },
    {
        id: 5,
        icon: "📊",
        title: "Data Analysis",
        description: "Generate analytical prompts for data insight",
        category: "analysis",
        tags: ["analytics", "business", "insights"],
        template: "Analyze this data: {data}. Find: {insights_needed}. Present findings in: {format}. Focus on: {focus_areas}."
    },
    {
        id: 6,
        icon: "💰",
        title: "Sales Pitch",
        description: "Generate persuasive sales pitches",
        category: "sales",
        tags: ["sales", "conversion", "marketing"],
        template: "Create a sales pitch for {product/service} targeting {buyer_persona}. Problem they face: {problem}. Solution: {solution}. Call to action: {cta}."
    }
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    populateTemplates();
    loadLibrary();
});

// Event Listeners
function initializeEventListeners() {
    // Tab Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => switchTab(e.target.dataset.tab));
    });

    // AI Type Selection
    document.querySelectorAll('.ai-type-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.ai-type-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            appState.selectedAI = e.currentTarget.dataset.ai;
        });
    });

    // Character Count
    document.getElementById('description').addEventListener('input', (e) => {
        document.getElementById('charCount').textContent = e.target.value.length;
    });

    // Category Selection
    document.getElementById('category').addEventListener('change', (e) => {
        appState.selectedCategory = e.target.value;
    });

    // Tone Selection
    document.querySelectorAll('input[name="tone"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                appState.selectedTones.push(e.target.value);
            } else {
                appState.selectedTones = appState.selectedTones.filter(t => t !== e.target.value);
            }
        });
    });

    // Generate Button
    document.getElementById('generateBtn').addEventListener('click', generatePrompt);

    // Action Buttons
    document.getElementById('copyBtn')?.addEventListener('click', copyToClipboard);
    document.getElementById('saveBtn')?.addEventListener('click', openSaveModal);
    document.getElementById('downloadBtn')?.addEventListener('click', downloadAsCSV);
    document.getElementById('optimizeBtn')?.addEventListener('click', optimizePrompt);

    // Modal Controls
    document.querySelector('.modal-close')?.addEventListener('click', closeSaveModal);
    document.getElementById('cancelSave')?.addEventListener('click', closeSaveModal);
    document.getElementById('confirmSave')?.addEventListener('click', savePrompt);
    document.getElementById('modalOverlay')?.addEventListener('click', closeSaveModal);

    // Library Search/Filter
    document.getElementById('searchLibrary')?.addEventListener('input', filterLibrary);
    document.getElementById('filterLibrary')?.addEventListener('change', filterLibrary);
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName)?.classList.add('active');
    event.target.classList.add('active');
}

// Prompt Generation
function generatePrompt() {
    const description = document.getElementById('description').value;
    const category = document.getElementById('category').value;
    
    if (!description) {
        showToast('Please describe what you want to create', 'error');
        return;
    }

    if (!category) {
        showToast('Please select a category', 'error');
        return;
    }

    const aiType = appState.selectedAI;
    const toneText = appState.selectedTones.length > 0 ? appState.selectedTones.join(', ') : 'professional and clear';
    const includeExamples = document.getElementById('includeExamples')?.checked;
    const addConstraints = document.getElementById('addConstraints')?.checked;
    const addContext = document.getElementById('addContext')?.checked;

    let generatedPrompt = generateByAIType(
        aiType,
        description,
        category,
        toneText,
        includeExamples,
        addConstraints,
        addContext
    );

    displayGeneratedPrompt(generatedPrompt);
    appState.currentPrompt = generatedPrompt;
    document.getElementById('actionButtons').style.display = 'grid';
    document.getElementById('statsContainer').style.display = 'grid';
    updateStats(generatedPrompt);
}

// Generate Prompt by AI Type
function generateByAIType(aiType, description, category, tone, includeExamples, addConstraints, addContext) {
    let prompt = '';
    const categoryText = categoryExpertise[category] || "expert";
    const expertiseContext = `You are a ${categoryText}`;

    if (['chatgpt', 'claude', 'gemini'].includes(aiType)) {
        prompt = `${expertiseContext}.\n\n`;
        if (addContext) {
            prompt += `Context and Background:\n${description}\n\n`;
        } else {
            prompt += `Task: ${description}\n\n`;
        }
        prompt += `Please provide a response that is ${tone}.`;
        if (addConstraints) {
            prompt += `\n\nConstraints:\n- Be concise and actionable\n- Use clear formatting\n- Include practical examples`;
        }
        if (includeExamples) {
            prompt += `\n\nExample format:\n[Provide an example of the desired output format]`;
        }
    } else {
        prompt = `${description}`;
        prompt += `, ${tone}`;
        if (addContext) {
            prompt += `, detailed, high quality, professional`;
        }
        if (addConstraints) {
            prompt += `, --ar 16:9 --q 2`;
        }
    }

    return prompt;
}

// Display Generated Prompt
function displayGeneratedPrompt(prompt) {
    const outputContainer = document.getElementById('outputContainer');
    outputContainer.innerHTML = `<div id="generatedPrompt">${escapeHtml(prompt)}</div>`;
}

// Update Statistics
function updateStats(prompt) {
    const words = prompt.trim().split(/\s+/).length;
    const chars = prompt.length;
    const qualityScore = calculateQualityScore(prompt);
    document.getElementById('wordCount').textContent = words;
    document.getElementById('charCountOutput').textContent = chars;
    document.getElementById('qualityScore').textContent = qualityScore + '%';
}

// Calculate Quality Score
function calculateQualityScore(prompt) {
    let score = 50;
    if (prompt.length > 100) score += 10;
    if (prompt.length > 300) score += 10;
    if (prompt.includes('example') || prompt.includes('Example')) score += 5;
    if (prompt.includes(':')) score += 5;
    if (appState.selectedTones.length > 0) score += 10;
    if (appState.selectedCategory) score += 10;
    return Math.min(score, 100);
}

// Copy to Clipboard
function copyToClipboard() {
    const text = appState.currentPrompt;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Prompt copied to clipboard!', 'success');
    });
}

// Save Modal
function openSaveModal() {
    document.getElementById('saveModal').classList.add('active');
    document.getElementById('modalOverlay').classList.add('active');
}

function closeSaveModal() {
    document.getElementById('saveModal').classList.remove('active');
    document.getElementById('modalOverlay').classList.remove('active');
}

function savePrompt() {
    const title = document.getElementById('promptTitle').value;
    const description = document.getElementById('promptDescription').value;
    const tags = document.getElementById('promptTags').value.split(',').map(t => t.trim());

    if (!title) {
        showToast('Please enter a title', 'error');
        return;
    }

    const promptObj = {
        id: Date.now(),
        title,
        description,
        tags,
        content: appState.currentPrompt,
        aiType: appState.selectedAI,
        category: appState.selectedCategory,
        createdAt: new Date().toISOString(),
        wordCount: appState.currentPrompt.trim().split(/\s+/).length
    };

    appState.library.push(promptObj);
    localStorage.setItem('promptLibrary', JSON.stringify(appState.library));
    closeSaveModal();
    loadLibrary();
    showToast('Prompt saved to library!', 'success');
    document.getElementById('promptTitle').value = '';
    document.getElementById('promptDescription').value = '';
    document.getElementById('promptTags').value = '';
}

// Download as CSV
function downloadAsCSV() {
    if (!appState.currentPrompt) {
        showToast('No prompt to download', 'error');
        return;
    }

    const csvContent = [
        ['AI Type', appState.selectedAI],
        ['Category', appState.selectedCategory],
        ['Tones', appState.selectedTones.join('; ')],
        ['Created', new Date().toLocaleString()],
        [''],
        ['Prompt Content'],
        [appState.currentPrompt]
    ]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    showToast('Prompt downloaded as CSV!', 'success');
}

// Optimize Prompt
function optimizePrompt() {
    if (!appState.currentPrompt) {
        showToast('No prompt to optimize', 'error');
        return;
    }

    let optimized = appState.currentPrompt;
    optimized += '\n\n--- Optimization Tips ---\n';
    optimized += '• Be specific and detailed\n';
    optimized += '• Use clear formatting\n';
    optimized += '• Include context when needed\n';
    optimized += '• Specify output format\n';
    optimized += '• Add constraints if necessary';

    displayGeneratedPrompt(optimized);
    showToast('Prompt optimized with suggestions!', 'success');
}

// Load Library
function loadLibrary() {
    const libraryList = document.getElementById('libraryList');

    if (appState.library.length === 0) {
        libraryList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📭</div>
                <p>No prompts saved yet</p>
                <small>Generate and save prompts to build your library</small>
            </div>
        `;
        return;
    }

    libraryList.innerHTML = appState.library.map(prompt => `
        <div class="prompt-card">
            <div class="prompt-card-title">${escapeHtml(prompt.title)}</div>
            <div class="prompt-card-meta">
                <span>${prompt.aiType}</span>
                <span class="prompt-card-badge">${prompt.category}</span>
            </div>
            <div class="prompt-card-preview">${escapeHtml(prompt.content.substring(0, 150))}...</div>
            <div class="prompt-card-actions">
                <button onclick="usePrompt(${prompt.id})">Use</button>
                <button onclick="deletePrompt(${prompt.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Use Prompt from Library
function usePrompt(id) {
    const prompt = appState.library.find(p => p.id === id);
    if (prompt) {
        appState.currentPrompt = prompt.content;
        displayGeneratedPrompt(prompt.content);
        document.getElementById('actionButtons').style.display = 'grid';
        document.getElementById('statsContainer').style.display = 'grid';
        updateStats(prompt.content);
        switchTab('generator');
        showToast('Prompt loaded!', 'success');
    }
}

// Delete Prompt
function deletePrompt(id) {
    if (confirm('Are you sure you want to delete this prompt?')) {
        appState.library = appState.library.filter(p => p.id !== id);
        localStorage.setItem('promptLibrary', JSON.stringify(appState.library));
        loadLibrary();
        showToast('Prompt deleted', 'success');
    }
}

// Filter Library
function filterLibrary() {
    const searchTerm = document.getElementById('searchLibrary').value.toLowerCase();
    const categoryFilter = document.getElementById('filterLibrary').value;

    const filtered = appState.library.filter(prompt => {
        const matchesSearch = prompt.title.toLowerCase().includes(searchTerm) || 
                            prompt.tags.some(tag => tag.toLowerCase().includes(searchTerm));
        const matchesCategory = !categoryFilter || prompt.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const libraryList = document.getElementById('libraryList');
    if (filtered.length === 0) {
        libraryList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔍</div>
                <p>No prompts found</p>
                <small>Try adjusting your search or filters</small>
            </div>
        `;
        return;
    }

    libraryList.innerHTML = filtered.map(prompt => `
        <div class="prompt-card">
            <div class="prompt-card-title">${escapeHtml(prompt.title)}</div>
            <div class="prompt-card-meta">
                <span>${prompt.aiType}</span>
                <span class="prompt-card-badge">${prompt.category}</span>
            </div>
            <div class="prompt-card-preview">${escapeHtml(prompt.content.substring(0, 150))}...</div>
            <div class="prompt-card-actions">
                <button onclick="usePrompt(${prompt.id})">Use</button>
                <button onclick="deletePrompt(${prompt.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Populate Templates
function populateTemplates() {
    const templatesList = document.getElementById('templatesList');
    
    templatesList.innerHTML = templatesLibrary.map(template => `
        <div class="template-card">
            <div class="template-icon">${template.icon}</div>
            <div class="template-title">${template.title}</div>
            <div class="template-description">${template.description}</div>
            <div class="template-tags">
                ${template.tags.map(tag => `<span class="template-tag">${tag}</span>`).join('')}
            </div>
            <button class="template-btn" onclick="applyTemplate('${template.id}', '${escapeHtml(template.template)}')">
                Use Template
            </button>
        </div>
    `).join('');
}

// Apply Template
function applyTemplate(id, templateText) {
    document.getElementById('description').value = templateText;
    document.getElementById('charCount').textContent = templateText.length;
    switchTab('generator');
    showToast('Template applied! Fill in the variables and generate.', 'success');
    document.getElementById('description').focus();
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast active ${type}`;
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
