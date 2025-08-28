/*
TEXT GENERATION TROUBLESHOOTING AND FIX
=======================================

Based on analysis of your code, here are the main issues and fixes:

ISSUE 1: Element Initialization Timing
- Text elements might not exist when TextGenerator is initialized
- Tab content is hidden by default

ISSUE 2: Event Listener Conflicts
- Multiple listeners might be attached
- Form submit events might not work properly

ISSUE 3: API Integration Issues
- Hugging Face text API might have different response formats
- Error handling might be too aggressive

ISSUE 4: CSS/Display Issues
- Hidden elements may cause problems
- Tab switching may not work properly
*/

// FIXED TEXT GENERATOR CLASS
class FixedTextGenerator {
    constructor() {
        console.log('🔧 FixedTextGenerator: Starting initialization...');
        this.isInitialized = false;
        this.initAttempts = 0;
        this.maxInitAttempts = 10;
        
        // Try to initialize immediately
        this.initialize();
        
        // Also try when text tab is clicked
        this.setupTabWatcher();
    }
    
    initialize() {
        this.initAttempts++;
        console.log(`🔧 FixedTextGenerator: Initialization attempt ${this.initAttempts}`);
        
        // Check if text tab exists and is accessible
        const textTab = document.getElementById('textTab');
        if (!textTab) {
            console.error('🚨 Text tab not found in DOM');
            return this.retryInitialization();
        }
        
        // Check if we can find the text form
        const textForm = document.getElementById('textForm');
        if (!textForm) {
            console.error('🚨 Text form not found in DOM');
            return this.retryInitialization();
        }
        
        console.log('✅ Text elements found, proceeding with initialization...');
        this.initializeElements();
        this.setupEventListeners();
        this.loadStoredApiKey();
        this.isInitialized = true;
        
        console.log('✅ FixedTextGenerator: Initialization complete!');
    }
    
    retryInitialization() {
        if (this.initAttempts < this.maxInitAttempts) {
            console.log(`⏳ Retrying initialization in 500ms... (attempt ${this.initAttempts}/${this.maxInitAttempts})`);
            setTimeout(() => this.initialize(), 500);
        } else {
            console.error('🚨 Failed to initialize after maximum attempts');
        }
    }
    
    setupTabWatcher() {
        // Watch for text tab clicks
        const textTabBtn = document.querySelector('[data-tab="text"]');
        if (textTabBtn) {
            textTabBtn.addEventListener('click', () => {
                console.log('📝 Text tab clicked, ensuring initialization...');
                setTimeout(() => {
                    if (!this.isInitialized) {
                        this.initialize();
                    }
                }, 100);
            });
        }
    }
    
    initializeElements() {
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
        
        const elements = {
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
        };
        
        console.log('🔍 Element check:', elements);
        
        const missingElements = Object.entries(elements)
            .filter(([key, exists]) => !exists)
            .map(([key]) => key);
            
        if (missingElements.length > 0) {
            console.warn('⚠️ Missing elements:', missingElements);
        }
    }
    
    loadStoredApiKey() {
        const storedKey = localStorage.getItem('hf_api_key');
        if (storedKey && this.textApiKeyInput) {
            this.textApiKeyInput.value = storedKey;
            console.log('🔑 Loaded stored API key');
        }
    }
    
    setupEventListeners() {
        // Remove any existing listeners first
        if (this.textForm && !this.textForm.dataset.listenerAttached) {
            this.textForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('📝 Form submitted via event listener');
                this.handleTextSubmit(e);
            });
            this.textForm.dataset.listenerAttached = 'true';
            console.log('✅ Text form listener attached');
        }
        
        // Add other button listeners
        if (this.copyTextBtn && !this.copyTextBtn.dataset.listenerAttached) {
            this.copyTextBtn.addEventListener('click', () => this.copyText());
            this.copyTextBtn.dataset.listenerAttached = 'true';
        }
        
        if (this.downloadTextBtn && !this.downloadTextBtn.dataset.listenerAttached) {
            this.downloadTextBtn.addEventListener('click', () => this.downloadText());
            this.downloadTextBtn.dataset.listenerAttached = 'true';
        }
        
        if (this.regenerateBtn && !this.regenerateBtn.dataset.listenerAttached) {
            this.regenerateBtn.addEventListener('click', () => this.regenerateText());
            this.regenerateBtn.dataset.listenerAttached = 'true';
        }
        
        if (this.textApiKeyInput && !this.textApiKeyInput.dataset.listenerAttached) {
            this.textApiKeyInput.addEventListener('change', () => this.saveApiKey());
            this.textApiKeyInput.dataset.listenerAttached = 'true';
        }
    }
    
    async handleTextSubmit(e) {
        e.preventDefault();
        console.log('🚀 Starting text generation...');
        
        const prompt = this.textPromptInput?.value?.trim();
        const textType = this.textTypeSelect?.value || 'story';
        const model = this.textModelSelect?.value || 'distilgpt2';
        const maxLength = parseInt(this.maxLengthSelect?.value || '150');
        const apiKey = this.textApiKeyInput?.value?.trim();
        
        console.log('📊 Generation params:', { 
            prompt, 
            textType, 
            model, 
            maxLength, 
            hasApiKey: !!apiKey 
        });
        
        if (!prompt) {
            this.showError('Please enter a description for your text.');
            return;
        }
        
        await this.generateText(prompt, textType, model, maxLength, apiKey);
    }
    
    async generateText(prompt, textType, model, maxLength, apiKey) {
        console.log('🔄 generateText called with:', { prompt, textType, model, maxLength, hasApiKey: !!apiKey });
        
        this.setLoadingState(true);
        this.hideError();
        this.hideResult();
        
        try {
            let generatedText = null;
            
            // Try Hugging Face API if we have a valid API key
            if (apiKey && apiKey.startsWith('hf_')) {
                console.log('🔗 Trying Hugging Face API...');
                generatedText = await this.tryHuggingFaceAPI(prompt, textType, model, maxLength, apiKey);
                
                if (generatedText) {
                    console.log('✅ HF API succeeded');
                } else {
                    console.log('❌ HF API failed, falling back...');
                }
            } else {
                console.log('⚠️ No valid API key provided, skipping HF API');
            }
            
            // Try alternative services
            if (!generatedText) {
                console.log('🌐 Trying alternative text services...');
                generatedText = await this.tryAlternativeServices(prompt, textType, maxLength);
            }
            
            // Final fallback to demo text
            if (!generatedText) {
                console.log('🎭 Generating demo text...');
                generatedText = this.generateDemoText(prompt, textType, maxLength);
            }
            
            console.log('📄 Final generated text:', generatedText?.substring(0, 100) + '...');
            this.showResult(generatedText);
            
        } catch (error) {
            console.error('💥 Error in generateText:', error);
            this.showError(`Error generating text: ${error.message}`);
        } finally {
            this.setLoadingState(false);
        }
    }
    
    async tryHuggingFaceAPI(prompt, textType, model, maxLength, apiKey) {
        try {
            const enhancedPrompt = this.enhancePromptForType(prompt, textType);
            console.log('📝 Enhanced prompt:', enhancedPrompt);
            
            const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    inputs: enhancedPrompt,
                    parameters: {
                        max_new_tokens: Math.min(maxLength, 250),
                        temperature: 0.8,
                        do_sample: true,
                        top_p: 0.9,
                        top_k: 50,
                        repetition_penalty: 1.1,
                        return_full_text: false
                    },
                    options: {
                        wait_for_model: true,
                        use_cache: false
                    }
                })
            });
            
            console.log('🌐 HF API response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.warn('⚠️ HF API error:', response.status, errorText);
                
                if (response.status === 503) {
                    throw new Error('Model is loading, please wait and try again in 1-2 minutes');
                } else if (response.status === 401) {
                    throw new Error('Invalid API key. Please check your Hugging Face token');
                } else if (response.status === 429) {
                    throw new Error('Rate limit exceeded. Please wait a moment and try again');
                }
                
                return null;
            }
            
            const result = await response.json();
            console.log('📊 HF API result structure:', Object.keys(result), result);
            
            if (Array.isArray(result) && result.length > 0 && result[0].generated_text) {
                return result[0].generated_text;
            } else if (result.generated_text) {
                return result.generated_text;
            } else if (typeof result === 'string') {
                return result;
            } else {
                console.warn('⚠️ Unexpected HF API response format:', result);
                return null;
            }
            
        } catch (error) {
            console.error('💥 HF API error:', error);
            throw error;
        }
    }
    
    async tryAlternativeServices(prompt, textType, maxLength) {
        // For now, just return null to fall back to demo text
        // You can add other APIs here later
        console.log('🌐 No alternative text services configured, using demo text');
        return null;
    }
    
    enhancePromptForType(prompt, textType) {
        const enhancements = {
            'story': `Write a creative story: ${prompt}`,
            'article': `Write an informative article about: ${prompt}`,
            'email': `Write a professional email regarding: ${prompt}`,
            'code': `Generate code for: ${prompt}`,
            'poem': `Write a poem about: ${prompt}`,
            'summary': `Create a summary of: ${prompt}`,
            'chat': `Respond conversationally about: ${prompt}`,
            'custom': prompt
        };
        
        return enhancements[textType] || prompt;
    }
    
    generateDemoText(prompt, textType, maxLength) {
        const templates = {
            'story': `Once upon a time, in a world where ${prompt} was the center of attention, an extraordinary adventure began. The protagonist discovered hidden secrets and faced incredible challenges that tested their courage and determination. Through twists and turns, allies and adversaries, the story unfolded with remarkable depth and meaning, ultimately leading to a satisfying and thought-provoking conclusion.`,
            
            'article': `# Understanding ${prompt}: A Comprehensive Analysis\n\nIn today's rapidly evolving world, ${prompt} has emerged as a significant topic worthy of careful examination. This article explores the various aspects, implications, and potential future developments related to this important subject.\n\n## Key Points\n- Comprehensive overview of current trends\n- Analysis of potential impacts and opportunities\n- Expert insights and recommendations\n\nThrough thorough research and analysis, we can better understand the complexities and nuances surrounding ${prompt}.`,
            
            'email': `Subject: Important Information About ${prompt}\n\nDear Valued Colleague,\n\nI hope this message finds you well. I wanted to reach out to discuss some recent developments regarding ${prompt} that I believe will be of significant interest to you and your team.\n\nAfter careful consideration and analysis, I've identified several key opportunities and considerations that align with our current objectives. I would welcome the opportunity to discuss these insights in more detail at your earliest convenience.\n\nPlease let me know if you have any questions or would like to schedule a meeting to explore this further.\n\nBest regards,\n[Your Name]`,
            
            'code': `// Implementation for: ${prompt}\nclass ${this.toPascalCase(prompt.split(' ')[0] || 'Example')}Manager {\n    constructor(options = {}) {\n        this.config = {\n            enabled: true,\n            debug: false,\n            ...options\n        };\n        this.initialize();\n    }\n\n    initialize() {\n        console.log('Initializing ${prompt} system...');\n        // Setup logic here\n        return this;\n    }\n\n    process(input) {\n        if (!this.config.enabled) return null;\n        \n        return {\n            success: true,\n            data: this.transform(input),\n            timestamp: new Date().toISOString()\n        };\n    }\n\n    transform(data) {\n        // Transform logic for ${prompt}\n        return data;\n    }\n}\n\n// Usage:\nconst manager = new ${this.toPascalCase(prompt.split(' ')[0] || 'Example')}Manager();\nconst result = manager.process(inputData);`,
            
            'poem': `A Reflection on ${prompt}\n\nIn gentle whispers of the morning light,\n${prompt} dances through our sight,\nWith graceful steps and stories untold,\nUnfolding mysteries, precious as gold.\n\nThrough seasons of change and growth,\nIt keeps its sacred, timeless oath,\nTo inspire hearts and lift the soul,\nMaking broken spirits whole.\n\nIn every moment, every day,\n${prompt} shows us the way,\nTo find the beauty that surrounds,\nIn simple sights and peaceful sounds.\n\nSo let us celebrate and embrace\nThis wonder, filled with gentle grace.`,
            
            'summary': `Summary: ${prompt}\n\nThis comprehensive overview examines the key aspects and significance of ${prompt}. The analysis covers fundamental concepts, practical applications, and important considerations for understanding this topic.\n\nKey highlights include:\n• Essential background information\n• Current trends and developments\n• Practical implications and applications\n• Future outlook and potential opportunities\n\nThe summary provides a solid foundation for further exploration and understanding of ${prompt}.`,
            
            'chat': `That's a really interesting question about ${prompt}! I'd be happy to discuss this with you.\n\nFrom what I understand, there are several fascinating aspects to consider when it comes to ${prompt}. It's a topic that has captured the attention of many people recently, and for good reason.\n\nWhat specifically about ${prompt} are you most curious about? I think you'll find there are many different angles to explore, and I'd love to help you dive deeper into whichever aspects interest you most.\n\nFeel free to ask me any specific questions you might have!`
        };
        
        let text = templates[textType] || templates['article'].replace(/Understanding [^:]+/, `Understanding ${prompt}`);
        
        // Adjust length roughly
        if (text.length > maxLength * 6) {
            text = text.substring(0, maxLength * 6) + '...';
        }
        
        return text + '\n\n---\n*This is a demo response. Connect your Hugging Face API key for AI-generated content!*';
    }
    
    toPascalCase(str) {
        if (!str) return 'Example';
        return str.replace(/\w+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).replace(/\s+/g, '');
    }
    
    async regenerateText() {
        const prompt = this.textPromptInput?.value?.trim();
        if (prompt) {
            const textType = this.textTypeSelect?.value || 'story';
            const model = this.textModelSelect?.value || 'distilgpt2';
            const maxLength = parseInt(this.maxLengthSelect?.value || '150');
            const apiKey = this.textApiKeyInput?.value?.trim();
            await this.generateText(prompt, textType, model, maxLength, apiKey);
        }
    }
    
    async copyText() {
        try {
            const textContent = this.generatedTextDiv?.textContent || this.generatedTextDiv?.innerText || '';
            await navigator.clipboard.writeText(textContent);
            this.showMessage('✅ Text copied to clipboard!');
        } catch (error) {
            console.error('Copy failed:', error);
            // Fallback method
            const textArea = document.createElement('textarea');
            textArea.value = this.generatedTextDiv?.textContent || '';
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showMessage('✅ Text copied to clipboard!');
        }
    }
    
    downloadText() {
        const textContent = this.generatedTextDiv?.textContent || this.generatedTextDiv?.innerText || '';
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.download = `ai-generated-text-${Date.now()}.txt`;
        link.href = url;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showMessage('📁 Text downloaded!');
    }
    
    setLoadingState(loading) {
        console.log('⚙️ Setting loading state:', loading);
        
        if (this.generateTextBtn) {
            this.generateTextBtn.disabled = loading;
            
            const btnText = this.generateTextBtn.querySelector('.btn-text');
            const btnLoading = this.generateTextBtn.querySelector('.btn-loading');
            
            if (btnText) {
                btnText.style.display = loading ? 'none' : 'inline';
            }
            if (btnLoading) {
                btnLoading.style.display = loading ? 'inline' : 'none';
            }
        }
        
        if (this.textLoadingDiv) {
            this.textLoadingDiv.style.display = loading ? 'block' : 'none';
        }
    }
    
    showError(message) {
        console.error('🚨 Error:', message);
        if (this.textErrorDiv) {
            this.textErrorDiv.textContent = message;
            this.textErrorDiv.style.display = 'block';
            this.textErrorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            alert('Error: ' + message);
        }
    }
    
    hideError() {
        if (this.textErrorDiv) {
            this.textErrorDiv.style.display = 'none';
        }
    }
    
    showResult(text) {
        console.log('📄 Showing result...');
        if (this.generatedTextDiv && this.textResultDiv) {
            // Convert newlines to HTML breaks
            const formattedText = text.replace(/\n/g, '<br>');
            this.generatedTextDiv.innerHTML = formattedText;
            this.textResultDiv.style.display = 'block';
            this.textResultDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
    
    hideResult() {
        if (this.textResultDiv) {
            this.textResultDiv.style.display = 'none';
        }
    }
    
    saveApiKey() {
        const apiKey = this.textApiKeyInput?.value?.trim();
        if (apiKey) {
            localStorage.setItem('hf_api_key', apiKey);
            // Sync with image API key
            const imageApiKeyInput = document.getElementById('apiKey');
            if (imageApiKeyInput) {
                imageApiKeyInput.value = apiKey;
            }
            console.log('🔑 API key saved');
        }
    }
    
    showMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4caf50;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            font-family: system-ui, -apple-system, sans-serif;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// AUTO-INITIALIZATION AND TESTING
console.log('🔧 Loading FixedTextGenerator...');

// Test function
function testTextGeneration() {
    console.log('🧪 Testing text generation...');
    
    // Create a simple test interface
    const testButton = document.createElement('button');
    testButton.textContent = '🧪 Test Text Generation';
    testButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #ff5722;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 6px;
        cursor: pointer;
        z-index: 10000;
        font-family: system-ui, -apple-system, sans-serif;
    `;
    
    testButton.addEventListener('click', () => {
        console.log('🧪 Running text generation test...');
        
        // Try to generate some demo text
        const generator = window.fixedTextGenerator || new FixedTextGenerator();
        const demoText = generator.generateDemoText('a magical forest', 'story', 150);
        
        console.log('🧪 Test result:', demoText);
        alert('Test completed! Check console for details.');
    });
    
    document.body.appendChild(testButton);
}

// Initialize when ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('🔧 DOM loaded, initializing FixedTextGenerator...');
        window.fixedTextGenerator = new FixedTextGenerator();
        testTextGeneration();
    });
} else {
    console.log('🔧 DOM already ready, initializing FixedTextGenerator now...');
    window.fixedTextGenerator = new FixedTextGenerator();
    testTextGeneration();
}

console.log('✅ FixedTextGenerator loaded and ready!');
