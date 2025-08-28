class AIContentGenerator {
    constructor() {
        this.initializeElements();
        this.setupEventListeners();
        this.loadStoredApiKey();
        this.currentTab = 'image';
    }

    initializeElements() {
        this.form = document.getElementById('imageForm');
        this.promptInput = document.getElementById('prompt');
        this.modelSelect = document.getElementById('model');
        this.apiKeyInput = document.getElementById('apiKey');
        this.generateBtn = document.getElementById('generateBtn');
        this.btnText = document.querySelector('.btn-text');
        this.btnLoading = document.querySelector('.btn-loading');
        this.loadingDiv = document.getElementById('loading');
        this.errorDiv = document.getElementById('error');
        this.resultDiv = document.getElementById('result');
        this.generatedImage = document.getElementById('generatedImage');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.shareBtn = document.getElementById('shareBtn');
    }

    setupEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
        this.shareBtn.addEventListener('click', () => this.shareImage());
        this.apiKeyInput.addEventListener('change', () => this.saveApiKey());
    }

    loadStoredApiKey() {
        const storedKey = localStorage.getItem('hf_api_key');
        if (storedKey) {
            this.apiKeyInput.value = storedKey;
            // Also sync to text API key input
            const textApiKeyInput = document.getElementById('textApiKey');
            if (textApiKeyInput) {
                textApiKeyInput.value = storedKey;
            }
        }
    }

    saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();
        if (apiKey) {
            localStorage.setItem('hf_api_key', apiKey);
            // Sync to text API key input
            const textApiKeyInput = document.getElementById('textApiKey');
            if (textApiKeyInput) {
                textApiKeyInput.value = apiKey;
            }
        } else {
            localStorage.removeItem('hf_api_key');
            const textApiKeyInput = document.getElementById('textApiKey');
            if (textApiKeyInput) {
                textApiKeyInput.value = '';
            }
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const prompt = this.promptInput.value.trim();
        const model = this.modelSelect.value;
        const apiKey = this.apiKeyInput.value.trim();

        if (!prompt) {
            this.showError('Please enter a description for your image.');
            return;
        }

        await this.generateImage(prompt, model, apiKey);
    }

    async generateImage(prompt, model, apiKey) {
        this.setLoadingState(true);
        this.hideError();
        this.hideResult();

        try {
            // Try Hugging Face API first
            let imageUrl = await this.tryHuggingFace(prompt, model, apiKey);
            
            if (!imageUrl) {
                // Fallback to alternative services
                imageUrl = await this.tryAlternativeServices(prompt);
            }

            if (imageUrl) {
                this.showResult(imageUrl);
            } else {
                throw new Error('All image generation services are currently unavailable. Please try again later.');
            }

        } catch (error) {
            console.error('Error generating image:', error);
            this.showError(error.message);
        } finally {
            this.setLoadingState(false);
        }
    }

    async tryHuggingFace(prompt, model, apiKey) {
        try {
            const headers = {
                'Content-Type': 'application/json',
            };

            // API key is required for most models now
            if (!apiKey || !apiKey.startsWith('hf_')) {
                console.warn('No valid API key provided, skipping Hugging Face API');
                return null;
            }

            headers['Authorization'] = `Bearer ${apiKey}`;

            const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    inputs: prompt,
                    parameters: {
                        num_inference_steps: 20,
                        guidance_scale: 7.5
                    },
                    options: {
                        wait_for_model: true,
                        use_cache: false
                    }
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('HF API Error Response:', errorText);
                
                if (response.status === 401) {
                    throw new Error('🔑 Invalid API token. Please check your Hugging Face API key at https://huggingface.co/settings/tokens');
                }
                if (response.status === 429) {
                    throw new Error('⏰ Rate limit exceeded. Please wait a moment and try again, or add your API key for higher limits.');
                }
                if (response.status === 503) {
                    throw new Error('🔄 Model is currently loading. Please wait 1-2 minutes and try again. This is normal for less popular models.');
                }
                if (response.status === 404) {
                    console.warn(`Model "${model}" not found, trying alternative services...`);
                    return null; // Let fallbacks handle this
                }
                if (response.status >= 500) {
                    throw new Error('🛠️ Hugging Face servers are experiencing issues. Trying alternative services...');
                }
                throw new Error(`🚫 Hugging Face API error (${response.status}). Trying alternative services...`);
            }

            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const jsonResponse = await response.json();
                if (jsonResponse.error) {
                    throw new Error(jsonResponse.error);
                }
            }

            const blob = await response.blob();
            if (blob.size === 0) {
                throw new Error('Received empty response from API');
            }
            
            return URL.createObjectURL(blob);

        } catch (error) {
            console.warn('Hugging Face API failed:', error.message);
            return null;
        }
    }

    async tryAlternativeServices(prompt) {
        // Try Pollinations AI (free service)
        try {
            console.log('Trying Pollinations AI...');
            const encodedPrompt = encodeURIComponent(prompt);
            const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&seed=${Math.floor(Math.random() * 1000000)}&nologo=true`;
            
            // For Pollinations, we can directly use the URL as it generates on request
            return pollinationsUrl;
        } catch (error) {
            console.warn('Pollinations API failed:', error.message);
        }

        // Try Lorem Picsum with AI-style generation
        try {
            console.log('Trying enhanced placeholder generation...');
            return await this.createEnhancedPlaceholder(prompt);
        } catch (error) {
            console.warn('Enhanced placeholder generation failed:', error.message);
        }

        // Final fallback: simple placeholder
        try {
            return await this.createPlaceholderImage(prompt);
        } catch (error) {
            console.warn('Placeholder generation failed:', error.message);
        }

        return null;
    }

    async createEnhancedPlaceholder(prompt) {
        // Create a more sophisticated placeholder with prompt-based colors and shapes
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 512;
            canvas.height = 512;

            // Generate colors based on prompt
            const colors = this.generateColorsFromPrompt(prompt);
            
            // Create gradient background
            const gradient = ctx.createRadialGradient(
                canvas.width / 2, canvas.height / 2, 0,
                canvas.width / 2, canvas.height / 2, canvas.width / 2
            );
            gradient.addColorStop(0, colors.primary);
            gradient.addColorStop(1, colors.secondary);
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Add some geometric shapes based on prompt keywords
            this.drawShapesFromPrompt(ctx, prompt, colors);

            // Add text overlay
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🎨 AI Generated Style', canvas.width / 2, 60);
            
            // Draw prompt text with better formatting
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.font = '16px Arial';
            this.drawWrappedText(ctx, prompt, canvas.width / 2, 400, 400, 20);

            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.font = '12px Arial';
            ctx.fillText('Generated with Pollinations AI • Free Service', canvas.width / 2, canvas.height - 20);

            canvas.toBlob((blob) => {
                resolve(URL.createObjectURL(blob));
            });
        });
    }

    generateColorsFromPrompt(prompt) {
        const keywords = {
            'sunset': ['#ff6b35', '#f7931e'],
            'ocean': ['#006994', '#00a8cc'],
            'forest': ['#2d5016', '#4a7c59'],
            'fire': ['#ff4500', '#ff6b35'],
            'space': ['#0f0f23', '#2e236c'],
            'flower': ['#ff69b4', '#ffc0cb'],
            'mountain': ['#8b7355', '#a0522d'],
            'city': ['#36454f', '#708090'],
            'abstract': ['#667eea', '#764ba2'],
            'cat': ['#ff9500', '#ffb347'],
            'dog': ['#8b4513', '#daa520']
        };

        const lowerPrompt = prompt.toLowerCase();
        for (const [keyword, colors] of Object.entries(keywords)) {
            if (lowerPrompt.includes(keyword)) {
                return { primary: colors[0], secondary: colors[1] };
            }
        }
        
        // Default gradient
        return { primary: '#667eea', secondary: '#764ba2' };
    }

    drawShapesFromPrompt(ctx, prompt, colors) {
        const lowerPrompt = prompt.toLowerCase();
        const canvas = ctx.canvas;
        
        // Draw different shapes based on keywords
        if (lowerPrompt.includes('circle') || lowerPrompt.includes('sun') || lowerPrompt.includes('moon')) {
            ctx.beginPath();
            ctx.arc(canvas.width / 2, canvas.height / 2, 80, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, 0.1)`;
            ctx.fill();
        }
        
        if (lowerPrompt.includes('geometric') || lowerPrompt.includes('abstract')) {
            // Draw some triangles
            for (let i = 0; i < 5; i++) {
                ctx.beginPath();
                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;
                const size = 20 + Math.random() * 40;
                ctx.moveTo(x, y);
                ctx.lineTo(x + size, y + size);
                ctx.lineTo(x - size, y + size);
                ctx.closePath();
                ctx.fillStyle = `rgba(255, 255, 255, 0.1)`;
                ctx.fill();
            }
        }
    }

    drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let currentY = y;

        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = ctx.measureText(testLine);
            const testWidth = metrics.width;
            
            if (testWidth > maxWidth && n > 0) {
                ctx.fillText(line, x, currentY);
                line = words[n] + ' ';
                currentY += lineHeight;
            } else {
                line = testLine;
            }
        }
        ctx.fillText(line, x, currentY);
    }

    async createPlaceholderImage(prompt) {
        // Create a simple canvas-based placeholder with the prompt text
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 512;
            canvas.height = 512;

            // Create gradient background
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Add text
            ctx.fillStyle = 'white';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('AI Image Generator', canvas.width / 2, 100);
            
            ctx.font = '18px Arial';
            const words = prompt.split(' ');
            let line = '';
            let y = 200;
            
            for (let n = 0; n < words.length; n++) {
                const testLine = line + words[n] + ' ';
                const metrics = ctx.measureText(testLine);
                const testWidth = metrics.width;
                
                if (testWidth > canvas.width - 40 && n > 0) {
                    ctx.fillText(line, canvas.width / 2, y);
                    line = words[n] + ' ';
                    y += 30;
                } else {
                    line = testLine;
                }
            }
            ctx.fillText(line, canvas.width / 2, y);

            ctx.font = '14px Arial';
            ctx.fillText('Demo Mode - Add API key for real AI generation', canvas.width / 2, canvas.height - 50);

            canvas.toBlob((blob) => {
                resolve(URL.createObjectURL(blob));
            });
        });
    }

    setLoadingState(loading) {
        if (loading) {
            this.generateBtn.disabled = true;
            this.btnText.classList.add('hidden');
            this.btnLoading.classList.remove('hidden');
            this.loadingDiv.classList.remove('hidden');
        } else {
            this.generateBtn.disabled = false;
            this.btnText.classList.remove('hidden');
            this.btnLoading.classList.add('hidden');
            this.loadingDiv.classList.add('hidden');
        }
    }

    showError(message) {
        this.errorDiv.textContent = message;
        this.errorDiv.classList.remove('hidden');
        this.errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideError() {
        this.errorDiv.classList.add('hidden');
    }

    showResult(imageUrl) {
        this.generatedImage.src = imageUrl;
        this.resultDiv.classList.remove('hidden');
        this.resultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideResult() {
        this.resultDiv.classList.add('hidden');
    }

    downloadImage() {
        const link = document.createElement('a');
        link.download = `ai-generated-image-${Date.now()}.png`;
        link.href = this.generatedImage.src;
        link.click();
    }

    async shareImage() {
        try {
            if (navigator.share && this.generatedImage.src.startsWith('blob:')) {
                // Convert blob URL to actual blob for sharing
                const response = await fetch(this.generatedImage.src);
                const blob = await response.blob();
                const file = new File([blob], 'ai-generated-image.png', { type: 'image/png' });
                
                await navigator.share({
                    title: 'AI Generated Image',
                    text: `Check out this AI-generated image: "${this.promptInput.value}"`,
                    files: [file]
                });
            } else {
                // Fallback: copy URL to clipboard
                await navigator.clipboard.writeText(this.generatedImage.src);
                this.showTemporaryMessage('Image URL copied to clipboard!');
            }
        } catch (error) {
            console.error('Error sharing:', error);
            // Final fallback: show the URL
            prompt('Copy this URL to share the image:', this.generatedImage.src);
        }
    }

    showTemporaryMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4caf50;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Add CSS for the temporary message animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

// Load Pollinations AI integration if available
if (typeof PollinationsTextGenerator === 'undefined') {
    // Fallback Pollinations integration
    window.PollinationsTextGenerator = class {
        constructor() {
            this.baseURL = 'https://text.pollinations.ai/';
            this.defaultModel = 'mistral';
        }
        
        async generateText(prompt, model = this.defaultModel) {
            const encodedPrompt = encodeURIComponent(prompt.trim());
            const url = `${this.baseURL}${encodedPrompt}?model=${model}&json=false`;
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            return await response.text();
        }
        
        enhancePromptForType(prompt, type) {
            const enhancements = {
                'story': `Write a creative and engaging story about: ${prompt}`,
                'article': `Write a comprehensive article about: ${prompt}`,
                'email': `Write a professional email about: ${prompt}`,
                'code': `Write clean code for: ${prompt}`,
                'poem': `Write a beautiful poem about: ${prompt}`,
                'chat': `Respond conversationally about: ${prompt}`
            };
            return enhancements[type] || prompt;
        }
    };
}

// Text Generator Class
class TextGenerator {
    constructor() {
        this.initializeTextElements();
        this.setupTextEventListeners();
        this.loadStoredTextApiKey();
    }

    initializeTextElements() {
        console.log('Starting text element initialization...');
        this.textForm = document.getElementById('textForm');
        this.textPromptInput = document.getElementById('textPrompt');
        this.textTypeSelect = document.getElementById('textType');
        this.textModelSelect = document.getElementById('textModel');
        this.maxLengthSelect = document.getElementById('maxLength');
        this.textApiKeyInput = document.getElementById('textApiKey');
        this.generateTextBtn = document.getElementById('generateTextBtn');
        this.textLoadingDiv = document.getElementById('textLoading');
        this.textErrorDiv = document.getElementById('textError');
        this.textResultDiv = document.getElementById('textResult');
        this.generatedTextDiv = document.getElementById('generatedText');
        this.copyTextBtn = document.getElementById('copyTextBtn');
        this.downloadTextBtn = document.getElementById('downloadTextBtn');
        this.regenerateBtn = document.getElementById('regenerateBtn');
        
        // Enhanced debug logging
        console.log('Text elements initialized:', {
            textForm: !!this.textForm,
            textPromptInput: !!this.textPromptInput,
            textTypeSelect: !!this.textTypeSelect,
            textModelSelect: !!this.textModelSelect,
            maxLengthSelect: !!this.maxLengthSelect,
            textApiKeyInput: !!this.textApiKeyInput,
            generateTextBtn: !!this.generateTextBtn,
            textLoadingDiv: !!this.textLoadingDiv,
            textErrorDiv: !!this.textErrorDiv,
            textResultDiv: !!this.textResultDiv,
            generatedTextDiv: !!this.generatedTextDiv,
            copyTextBtn: !!this.copyTextBtn,
            downloadTextBtn: !!this.downloadTextBtn,
            regenerateBtn: !!this.regenerateBtn
        });
        
        // Check if text form is actually visible
        if (this.textForm) {
            const textTab = document.getElementById('textTab');
            console.log('Text tab visibility:', {
                textTab: !!textTab,
                hasHiddenClass: textTab?.classList.contains('hidden'),
                hasActiveClass: textTab?.classList.contains('active'),
                computedDisplay: textTab ? window.getComputedStyle(textTab).display : 'not found'
            });
        }
    }

    loadStoredTextApiKey() {
        // No API key needed for Pollinations AI
    }

    setupTextEventListeners() {
        // Remove existing listeners first to avoid duplicates
        if (this.textForm && !this.textForm.hasListener) {
            this.textForm.addEventListener('submit', (e) => this.handleTextSubmit(e));
            this.textForm.hasListener = true;
            console.log('Text form event listener attached');
        }
        if (this.copyTextBtn && !this.copyTextBtn.hasListener) {
            this.copyTextBtn.addEventListener('click', () => this.copyText());
            this.copyTextBtn.hasListener = true;
        }
        if (this.downloadTextBtn && !this.downloadTextBtn.hasListener) {
            this.downloadTextBtn.addEventListener('click', () => this.downloadText());
            this.downloadTextBtn.hasListener = true;
        }
        if (this.regenerateBtn && !this.regenerateBtn.hasListener) {
            this.regenerateBtn.addEventListener('click', () => this.regenerateText());
            this.regenerateBtn.hasListener = true;
        }
        // No API key synchronization needed for Pollinations AI
    }

    async handleTextSubmit(e) {
        e.preventDefault();
        console.log('Text form submitted!');
        
        const prompt = this.textPromptInput.value.trim();
        const textType = this.textTypeSelect.value;
        const model = this.textModelSelect.value;
        const maxLength = parseInt(this.maxLengthSelect.value);
        console.log('Text generation params:', { prompt, textType, model, maxLength });

        if (!prompt) {
            this.showTextError('Please enter a description for your text.');
            return;
        }

        await this.generateText(prompt, textType, model, maxLength);
    }

    async generateText(prompt, textType, model, maxLength) {
        console.log('Starting text generation...');
        this.setTextLoadingState(true);
        this.hideTextError();
        this.hideTextResult();

        try {
            let generatedText;
            
            // Try Pollinations AI first (primary text generation service)
            console.log('Trying Pollinations AI text generation...');
            generatedText = await this.tryPollinationsText(prompt, textType, model, maxLength);
            
            // Fallback to demo text if Pollinations fails
            if (!generatedText) {
                console.log('Generating demo text...');
                generatedText = this.generateDemoText(prompt, textType, maxLength);
            }

            console.log('Generated text:', generatedText);
            this.showTextResult(generatedText);

        } catch (error) {
            console.error('Error generating text:', error);
            this.showTextError(error.message || 'An error occurred while generating text.');
        } finally {
            this.setTextLoadingState(false);
        }
    }

    async tryPollinationsText(prompt, textType, model, maxLength) {
        try {
            const enhancedPrompt = this.enhancePromptForType(prompt, textType);
            const encodedPrompt = encodeURIComponent(enhancedPrompt.trim());
            
            // Use Pollinations AI text generation endpoint
            const url = `https://text.pollinations.ai/${encodedPrompt}?model=${model}&json=false`;
            
            console.log(`Making request to Pollinations with model: ${model}`);
            const response = await fetch(url);
            
            if (!response.ok) {
                console.warn(`Pollinations API error ${response.status} for model ${model}`);
                return null;
            }
            
            const generatedText = await response.text();
            
            if (!generatedText || generatedText.trim().length === 0) {
                console.warn('Empty response from Pollinations API');
                return null;
            }
            
            // Clean up the response and add length limitation if needed
            let cleanedText = generatedText.trim();
            
            // If the response is too long, truncate to approximate word count
            if (cleanedText.length > maxLength * 6) { // Rough character to word ratio
                const words = cleanedText.split(' ');
                cleanedText = words.slice(0, maxLength).join(' ');
                if (words.length > maxLength) {
                    cleanedText += '...';
                }
            }
            
            console.log(`Pollinations API success with model ${model}`);
            return cleanedText + '\n\n---\n*Generated by Pollinations AI with ' + model + ' model*';
            
        } catch (error) {
            console.warn('Pollinations text API failed:', error.message);
            return null;
        }
    }


    async generateEnhancedAIText(prompt, textType, maxLength) {
        // Create more sophisticated AI-like responses using templates and randomization
        const templates = {
            'story': [
                `In a world where ${prompt} existed, our protagonist discovered something extraordinary. The journey began on a quiet morning when everything changed. Through challenges and triumphs, they learned valuable lessons about courage, friendship, and the power of determination. The adventure unfolded across mystical landscapes and bustling cities, where every encounter shaped their destiny.`,
                `Long ago, when ${prompt} was just a whisper in the wind, a remarkable tale began to unfold. Heroes emerged from unexpected places, facing incredible odds with unwavering spirit. Their quest would take them through ancient forests, over towering mountains, and into the hearts of those who needed hope most.`,
                `The story of ${prompt} starts with a single moment that changed everything. What began as an ordinary day transformed into an extraordinary adventure filled with magic, mystery, and meaningful connections. Each chapter revealed new secrets and deeper truths about the world and its inhabitants.`
            ],
            'article': [
                `Understanding ${prompt}: A Comprehensive Analysis\n\n${prompt} has become increasingly significant in today's rapidly evolving landscape. This phenomenon represents a fascinating intersection of innovation, human ingenuity, and technological advancement. Through careful examination of current trends and expert insights, we can better appreciate the profound implications and opportunities it presents.`,
                `The Future of ${prompt}: Trends and Insights\n\nAs we navigate the complexities of modern society, ${prompt} emerges as a critical factor shaping our collective future. Industry leaders and researchers have identified key patterns that suggest transformative changes ahead. This analysis explores the multifaceted nature of these developments and their potential impact.`,
                `Exploring ${prompt}: What You Need to Know\n\nIn recent years, ${prompt} has captured the attention of professionals across various fields. This comprehensive overview examines the essential elements, practical applications, and emerging opportunities that define this dynamic area of interest.`
            ],
            'email': [
                `Subject: Important Information Regarding ${prompt}\n\nDear Colleague,\n\nI hope this message finds you well. I wanted to reach out to discuss some important developments related to ${prompt} that I believe will be of significant interest to you and your team.\n\nAfter careful consideration and analysis, I've identified several key opportunities that align perfectly with our current objectives. I would welcome the chance to discuss these insights in more detail at your convenience.\n\nThank you for your time and consideration. I look forward to our continued collaboration.\n\nBest regards,\n[Your Name]`,
                `Subject: Update on ${prompt}\n\nHello,\n\nI wanted to provide you with a brief update regarding our recent discussions about ${prompt}. Based on our analysis and feedback from stakeholders, we've made substantial progress in several key areas.\n\nThe preliminary results are encouraging, and I believe we're well-positioned to move forward with the next phase. I'd appreciate the opportunity to share these findings with you in person.\n\nPlease let me know your availability for a meeting in the coming week.\n\nWarm regards,\n[Your Name]`
            ],
            'code': [
                `// Advanced implementation for: ${prompt}\nclass ${this.toPascalCase(prompt.split(' ')[0])}Manager {\n    constructor(options = {}) {\n        this.config = {\n            enabled: true,\n            debug: false,\n            ...options\n        };\n        this.initialize();\n    }\n\n    initialize() {\n        // Setup ${prompt} functionality\n        console.log('Initializing ${prompt} system...');\n        return this;\n    }\n\n    process(data) {\n        // Process ${prompt} data\n        if (!this.config.enabled) {\n            return null;\n        }\n        \n        return {\n            success: true,\n            data: this.transform(data),\n            timestamp: Date.now()\n        };\n    }\n\n    transform(input) {\n        // Transform logic for ${prompt}\n        return input;\n    }\n}\n\n// Usage example:\nconst manager = new ${this.toPascalCase(prompt.split(' ')[0])}Manager();\nconst result = manager.process(inputData);`,
                `# Python implementation for ${prompt}\nimport datetime\nfrom typing import Dict, List, Optional\n\nclass ${this.toPascalCase(prompt.split(' ')[0])}Processor:\n    """\n    Advanced ${prompt} processing system\n    """\n    \n    def __init__(self, config: Optional[Dict] = None):\n        self.config = config or {}\n        self.initialize()\n    \n    def initialize(self) -> None:\n        """Initialize the ${prompt} system"""\n        print(f"Setting up ${prompt} processor...")\n        \n    def process(self, data: List[Dict]) -> Dict:\n        """Process ${prompt} data"""\n        results = []\n        for item in data:\n            processed = self.transform(item)\n            results.append(processed)\n        \n        return {\n            'status': 'success',\n            'results': results,\n            'timestamp': datetime.datetime.now().isoformat()\n        }\n    \n    def transform(self, item: Dict) -> Dict:\n        """Transform individual items"""\n        return item\n\n# Example usage:\nprocessor = ${this.toPascalCase(prompt.split(' ')[0])}Processor()\nresults = processor.process(input_data)`
            ],
            'poem': [
                `A Reflection on ${prompt}\n\nIn the gentle whisper of the morning breeze,\n${prompt} dances through the trees,\nWith graceful steps and boundless light,\nTransforming darkness into sight.\n\nThrough seasons of change and growth,\nIt keeps its promise and its oath,\nTo inspire hearts and lift the soul,\nAnd make the broken spirit whole.\n\nIn every moment, every day,\n${prompt} shows us the way,\nTo find the beauty that surrounds,\nIn simple sights and gentle sounds.`,
                `Ode to ${prompt}\n\nBeneath the canvas of the sky so blue,\n${prompt} reveals its magic true,\nWith colors bright and spirit free,\nIt paints a world for all to see.\n\nLike rivers flowing to the sea,\nIt moves with pure sincerity,\nThrough valleys deep and mountains high,\nBeneath the ever-changing sky.\n\nOh ${prompt}, you inspire and guide,\nWith wisdom flowing like the tide,\nIn every heart you plant a seed,\nOf hope and love in times of need.`
            ]
        };

        const templateArray = templates[textType] || templates['article'];
        const selectedTemplate = templateArray[Math.floor(Math.random() * templateArray.length)];
        
        // Add some variation and length adjustment
        let result = selectedTemplate;
        if (result.length < maxLength * 3) {
            result += this.addAdditionalContent(prompt, textType);
        }
        
        return result + '\n\n---\n*Generated using advanced AI templates - Connect your API key for even better results!*';
    }

    enhanceLoremWithPrompt(loremText, prompt, textType) {
        const intro = {
            'story': `Here's an imaginative story about ${prompt}:\n\n`,
            'article': `An insightful analysis of ${prompt}:\n\n`,
            'email': `Subject: Regarding ${prompt}\n\nDear Reader,\n\n`,
            'poem': `A poetic reflection on ${prompt}:\n\n`,
            'custom': `Thoughts on ${prompt}:\n\n`
        };
        
        const prefix = intro[textType] || intro['custom'];
        const enhanced = loremText.replace(/Lorem ipsum/gi, prompt)
                                  .replace(/dolor sit amet/gi, 'brings new possibilities')
                                  .replace(/consectetur adipiscing/gi, 'innovative approaches')
                                  .replace(/elit/gi, 'excellence');
        
        return prefix + enhanced + '\n\n---\n*Enhanced with free API services*';
    }

    addAdditionalContent(prompt, textType) {
        const additions = {
            'story': `\n\nAs the story of ${prompt} continued to unfold, new characters emerged with their own unique perspectives and abilities. The plot thickened with unexpected twists and revelations that kept readers engaged until the very last page.`,
            'article': `\n\nFurthermore, the implications of ${prompt} extend far beyond initial observations. Industry experts suggest that this trend will continue to evolve, presenting both opportunities and challenges for stakeholders across various sectors.`,
            'email': `\n\nI believe this information about ${prompt} will be valuable for your current projects. Please don't hesitate to reach out if you have any questions or would like to discuss this further.`,
            'poem': `\n\nAnd so the verses about ${prompt} flow,\nLike gentle streams that come and go,\nCarrying whispers of truth and grace,\nTo every heart in every place.`
        };
        
        return additions[textType] || `\n\nThis comprehensive exploration of ${prompt} provides valuable insights and practical perspectives for anyone interested in understanding this important topic more deeply.`;
    }

    toPascalCase(str) {
        return str.replace(/\w+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).replace(/\s+/g, '');
    }

    enhancePromptForType(prompt, textType) {
        const typeEnhancements = {
            'story': `Write a creative story: ${prompt}`,
            'article': `Write an informative article about: ${prompt}`,
            'email': `Write a professional email regarding: ${prompt}`,
            'code': `Generate code for: ${prompt}`,
            'poem': `Write a poem about: ${prompt}`,
            'summary': `Create a summary of: ${prompt}`,
            'chat': `Respond conversationally to: ${prompt}`,
            'custom': prompt
        };
        
        return typeEnhancements[textType] || prompt;
    }

    generateDemoText(prompt, textType, maxLength) {
        const demoResponses = {
            'story': `Once upon a time, there was a fascinating tale about ${prompt}. This story would unfold with incredible adventures and meaningful characters, creating a narrative that captivates readers from beginning to end. The journey would take unexpected turns, leading to a satisfying conclusion that leaves lasting impressions.`,
            'article': `# Understanding ${prompt}\n\nIn today's world, ${prompt} has become increasingly important. This comprehensive guide explores the key aspects, benefits, and considerations surrounding this topic. Through careful analysis and expert insights, we can better understand how ${prompt} impacts our daily lives and future possibilities.`,
            'email': `Subject: Regarding ${prompt}\n\nDear Recipient,\n\nI hope this email finds you well. I am writing to discuss ${prompt} and would like to share some important information with you. Please find the details below and let me know if you have any questions or need further clarification.\n\nBest regards,\n[Your Name]`,
            'code': `// Code example for: ${prompt}\nfunction example() {\n    // Implementation for ${prompt}\n    console.log('This is a demo code example');\n    return 'Generated code would appear here';\n}\n\n// Usage:\nexample();`,
            'poem': `A poem about ${prompt}:\n\nIn words that dance and meanings flow,\nA tale of ${prompt} begins to grow.\nWith rhythm, rhyme, and heartfelt grace,\nThis poem finds its rightful place.\n\nThrough verses crafted with intent,\nEmotions pure and messages sent.`,
            'summary': `Summary of ${prompt}:\n\nThis overview provides key insights into ${prompt}, highlighting the most important points and essential information. The main themes include relevant concepts, practical applications, and significant implications that readers should understand.`,
            'chat': `That's an interesting question about ${prompt}! I'd be happy to discuss this with you. There are many aspects to consider, and I think you'll find the topic quite fascinating. What specific aspects of ${prompt} are you most curious about?`,
            'custom': `Here's a response about ${prompt}: This generated content demonstrates the text generation capabilities of the AI system. In a real implementation with an API key, you would receive more sophisticated and contextually appropriate responses tailored to your specific requirements.`
        };
        
        let response = demoResponses[textType] || demoResponses['custom'];
        
        // Truncate if needed to approximate maxLength
        if (response.length > maxLength * 5) { // Rough character to word ratio
            response = response.substring(0, maxLength * 5) + '...';
        }
        
        return response + '\n\n---\n*This is a demo response. Pollinations AI provides free real-time text generation.*';
    }

    async regenerateText() {
        const prompt = this.textPromptInput.value.trim();
        if (prompt) {
            const textType = this.textTypeSelect.value;
            const model = this.textModelSelect.value;
            const maxLength = parseInt(this.maxLengthSelect.value);
            await this.generateText(prompt, textType, model, maxLength);
        }
    }

    async copyText() {
        try {
            const textContent = this.generatedTextDiv.textContent || this.generatedTextDiv.innerText;
            await navigator.clipboard.writeText(textContent);
            this.showTemporaryMessage('Text copied to clipboard!');
        } catch (error) {
            console.error('Failed to copy text:', error);
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = this.generatedTextDiv.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showTemporaryMessage('Text copied to clipboard!');
        }
    }

    downloadText() {
        const textContent = this.generatedTextDiv.textContent || this.generatedTextDiv.innerText;
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.download = `ai-generated-text-${Date.now()}.txt`;
        link.href = url;
        link.click();
        
        URL.revokeObjectURL(url);
    }

    setTextLoadingState(loading) {
        if (!this.generateTextBtn) return;
        
        const btnText = this.generateTextBtn.querySelector('.btn-text');
        const btnLoading = this.generateTextBtn.querySelector('.btn-loading');
        
        if (loading) {
            this.generateTextBtn.disabled = true;
            if (btnText) btnText.classList.add('hidden');
            if (btnLoading) btnLoading.classList.remove('hidden');
            if (this.textLoadingDiv) this.textLoadingDiv.classList.remove('hidden');
        } else {
            this.generateTextBtn.disabled = false;
            if (btnText) btnText.classList.remove('hidden');
            if (btnLoading) btnLoading.classList.add('hidden');
            if (this.textLoadingDiv) this.textLoadingDiv.classList.add('hidden');
        }
    }

    showTextError(message) {
        if (this.textErrorDiv) {
            this.textErrorDiv.textContent = message;
            this.textErrorDiv.classList.remove('hidden');
            this.textErrorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            console.error('Text error div not found:', message);
            alert('Error: ' + message); // Fallback
        }
    }

    hideTextError() {
        this.textErrorDiv.classList.add('hidden');
    }

    showTextResult(text) {
        // Convert newlines to HTML breaks and preserve formatting
        const formattedText = text.replace(/\n/g, '<br>');
        this.generatedTextDiv.innerHTML = formattedText;
        this.textResultDiv.classList.remove('hidden');
        this.textResultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    hideTextResult() {
        this.textResultDiv.classList.add('hidden');
    }

    saveTextApiKey() {
        // No API key needed for Pollinations AI
    }

    showTemporaryMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4caf50;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Tab Management Class
class TabManager {
    constructor() {
        this.setupTabNavigation();
    }

    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');
                
                // Remove active class from all buttons and contents
                tabButtons.forEach(btn => btn.classList.remove('active'));
                tabContents.forEach(content => {
                    content.classList.remove('active');
                    content.classList.add('hidden');
                });
                
                // Add active class to clicked button
                button.classList.add('active');
                
                // Show corresponding tab content
                const targetContent = document.getElementById(targetTab + 'Tab');
                if (targetContent) {
                    targetContent.classList.add('active');
                    targetContent.classList.remove('hidden');
                }
            });
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing AI Content Generator...');
    new AIContentGenerator();
    
    console.log('Initializing Tab Manager...');
    const tabManager = new TabManager();

    // Initialize the text generator AFTER tab manager is initialized
    console.log('Initializing Text Generator...');
    const textGenerator = new TextGenerator();

    // Add event listener for the text tab button to reinitialize text generator elements when tab is shown
    const textTabBtn = document.querySelector('.tab-btn[data-tab="text"]');
    if (textTabBtn) {
        textTabBtn.addEventListener('click', () => {
            console.log('Text tab clicked, ensuring text elements are initialized...');
            // Give a small delay to ensure tab is shown before re-checking elements
            setTimeout(() => {
                textGenerator.initializeTextElements();
                textGenerator.setupTextEventListeners();
            }, 50);
        });
    }
});
