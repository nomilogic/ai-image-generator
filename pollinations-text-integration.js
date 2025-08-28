/**
 * Pollinations AI Text Generation Integration
 * API Discovery: https://text.pollinations.ai/
 * 
 * Available Models:
 * - mistral (excellent quality)
 * - openai-fast (fast responses)
 * - claude (high quality)
 * - gemini (Google's model)
 * 
 * API Format: https://text.pollinations.ai/{prompt}?model={model}&json={true/false}
 */

class PollinationsTextGenerator {
    constructor() {
        this.baseURL = 'https://text.pollinations.ai/';
        this.models = {
            'mistral': { name: 'Mistral AI', description: 'High quality, balanced performance' },
            'openai-fast': { name: 'OpenAI Fast', description: 'Quick responses, good quality' },
            'claude': { name: 'Claude AI', description: 'Excellent reasoning and analysis' },
            'gemini': { name: 'Google Gemini', description: 'Advanced multimodal capabilities' },
            'llama': { name: 'Meta LLaMA', description: 'Open-source powerhouse' }
        };
        this.defaultModel = 'mistral';
    }

    /**
     * Generate text using Pollinations AI
     * @param {string} prompt - The text prompt
     * @param {string} model - Model to use (default: mistral)
     * @param {Object} options - Additional options
     * @returns {Promise<string>} Generated text
     */
    async generateText(prompt, model = this.defaultModel, options = {}) {
        try {
            console.log(`🌸 Pollinations AI: Generating text with ${model}`);
            
            // Clean and encode the prompt
            const encodedPrompt = encodeURIComponent(prompt.trim());
            
            // Build the URL
            const url = `${this.baseURL}${encodedPrompt}?model=${model}&json=false`;
            
            console.log(`📡 Request URL: ${url}`);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'User-Agent': 'AI-Content-Generator/1.0'
                }
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const generatedText = await response.text();
            
            if (!generatedText || generatedText.trim().length === 0) {
                throw new Error('Empty response from Pollinations AI');
            }
            
            console.log(`✅ Generated ${generatedText.length} characters`);
            return generatedText.trim();
            
        } catch (error) {
            console.error('❌ Pollinations AI error:', error);
            throw error;
        }
    }

    /**
     * Generate text with JSON response format
     * @param {string} prompt - The text prompt
     * @param {string} model - Model to use
     * @returns {Promise<Object>} JSON response with generated text
     */
    async generateTextJSON(prompt, model = this.defaultModel) {
        try {
            const encodedPrompt = encodeURIComponent(prompt.trim());
            const url = `${this.baseURL}${encodedPrompt}?model=${model}&json=true`;
            
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const jsonResponse = await response.json();
            return jsonResponse;
            
        } catch (error) {
            console.error('❌ Pollinations AI JSON error:', error);
            throw error;
        }
    }

    /**
     * Enhance prompt based on content type
     * @param {string} prompt - Original prompt
     * @param {string} type - Content type (story, article, email, etc.)
     * @returns {string} Enhanced prompt
     */
    enhancePromptForType(prompt, type) {
        const enhancements = {
            'story': `Write a creative and engaging story about: ${prompt}. Make it interesting with good characters and plot development.`,
            'article': `Write a comprehensive, informative article about: ${prompt}. Include key points, analysis, and practical insights.`,
            'email': `Write a professional and well-structured email about: ${prompt}. Make it clear, concise, and actionable.`,
            'code': `Write clean, well-commented code for: ${prompt}. Include explanations and best practices.`,
            'poem': `Write a beautiful, creative poem about: ${prompt}. Use vivid imagery and emotional depth.`,
            'summary': `Write a clear, concise summary about: ${prompt}. Cover the main points and key takeaways.`,
            'chat': `Respond conversationally and helpfully about: ${prompt}. Be friendly, informative, and engaging.`,
            'business': `Write a professional business document about: ${prompt}. Include analysis, recommendations, and strategic insights.`,
            'creative': `Write creative, original content about: ${prompt}. Be imaginative, unique, and inspiring.`,
            'technical': `Write detailed, technical content about: ${prompt}. Include specifications, procedures, and expert-level information.`
        };
        
        return enhancements[type] || prompt;
    }

    /**
     * Get list of available models
     * @returns {Object} Available models with descriptions
     */
    getAvailableModels() {
        return this.models;
    }

    /**
     * Test if the service is available
     * @returns {Promise<boolean>} Service availability
     */
    async testService() {
        try {
            const testPrompt = "Hello, testing API";
            const result = await this.generateText(testPrompt, 'openai-fast');
            return result && result.length > 0;
        } catch (error) {
            console.error('Service test failed:', error);
            return false;
        }
    }
}

// Enhanced TextGenerator class that integrates Pollinations AI
class EnhancedTextGenerator extends TextGenerator {
    constructor() {
        super();
        this.pollinations = new PollinationsTextGenerator();
        console.log('🌸 Enhanced TextGenerator with Pollinations AI initialized');
    }

    async generateText(prompt, textType, model, maxLength, apiKey) {
        console.log('🚀 Enhanced generateText called');
        
        this.setTextLoadingState(true);
        this.hideTextError();
        this.hideTextResult();

        try {
            let generatedText = null;
            
            // 1. Try Pollinations AI first (it's free and works!)
            console.log('🌸 Trying Pollinations AI...');
            try {
                const enhancedPrompt = this.pollinations.enhancePromptForType(prompt, textType);
                const pollinationsModel = this.mapToPollinationsModel(model);
                
                generatedText = await this.pollinations.generateText(enhancedPrompt, pollinationsModel);
                
                if (generatedText && generatedText.length > 10) {
                    console.log('✅ Pollinations AI succeeded');
                    generatedText += '\n\n---\n*Generated by Pollinations AI*';
                }
            } catch (error) {
                console.warn('⚠️ Pollinations AI failed:', error.message);
                generatedText = null;
            }
            
            // 2. Try Hugging Face API if we have a valid API key (fallback)
            if (!generatedText && apiKey && apiKey.startsWith('hf_')) {
                console.log('🤗 Trying Hugging Face API as fallback...');
                try {
                    generatedText = await this.tryHuggingFaceText(prompt, textType, model, maxLength, apiKey);
                    if (generatedText) {
                        generatedText += '\n\n---\n*Generated by Hugging Face AI*';
                    }
                } catch (error) {
                    console.warn('⚠️ Hugging Face failed:', error.message);
                }
            }
            
            // 3. Final fallback to enhanced demo text
            if (!generatedText) {
                console.log('🎭 Using enhanced demo text...');
                generatedText = this.generateEnhancedDemoText(prompt, textType, maxLength);
            }
            
            // Limit length if needed
            if (maxLength && generatedText.length > maxLength * 6) {
                generatedText = generatedText.substring(0, maxLength * 6) + '...';
            }
            
            console.log('📄 Final generated text length:', generatedText.length);
            this.showTextResult(generatedText);
            
        } catch (error) {
            console.error('💥 Error in enhanced generateText:', error);
            this.showTextError(`Error generating text: ${error.message}`);
        } finally {
            this.setTextLoadingState(false);
        }
    }

    /**
     * Map HuggingFace model names to Pollinations model names
     * @param {string} hfModel - HuggingFace model name
     * @returns {string} Pollinations model name
     */
    mapToPollinationsModel(hfModel) {
        const mapping = {
            'microsoft/DialoGPT-medium': 'openai-fast',
            'gpt2': 'mistral', 
            'distilgpt2': 'openai-fast',
            'EleutherAI/gpt-neo-125M': 'mistral',
            'Salesforce/codegen-350M-mono': 'claude',
            'bigscience/bloom-560m': 'gemini',
            'facebook/opt-350m': 'mistral'
        };
        
        return mapping[hfModel] || 'mistral';
    }

    /**
     * Enhanced demo text with better templates
     */
    generateEnhancedDemoText(prompt, textType, maxLength) {
        const templates = {
            'story': `In the realm of imagination, where ${prompt} takes center stage, an extraordinary tale unfolds. Our journey begins in a world not unlike our own, yet touched by something magical and profound. The protagonist, driven by curiosity and determination, embarks on an adventure that will test their courage and reveal hidden truths about themselves and the world around them. Through trials and triumphs, friendships forged and obstacles overcome, this story weaves together themes of hope, discovery, and the endless possibilities that await those brave enough to seek them.`,
            
            'article': `# In-Depth Analysis: ${prompt}\n\nIn today's rapidly evolving landscape, ${prompt} has emerged as a pivotal topic deserving comprehensive examination. This article delves into the multifaceted aspects of this subject, providing readers with essential insights and practical understanding.\n\n## Key Perspectives\n\nExperts across various fields have contributed valuable insights into ${prompt}, revealing its significance and potential impact on our future. The convergence of innovation, practical application, and strategic thinking creates a fascinating framework for analysis.\n\n## Implications and Opportunities\n\nAs we look toward the future, ${prompt} presents both challenges and remarkable opportunities for growth, innovation, and positive change.`,
            
            'email': `Subject: Important Insights Regarding ${prompt}\n\nDear Colleague,\n\nI hope this message finds you well. I wanted to share some important information about ${prompt} that I believe will be valuable for our ongoing projects and future planning.\n\nAfter thorough research and analysis, I've identified several key points that could significantly impact our approach:\n\n• Strategic considerations that align with our current objectives\n• Innovative approaches that could enhance our capabilities\n• Potential opportunities for collaboration and growth\n\nI would welcome the opportunity to discuss these insights in more detail at your convenience. Please let me know when you might be available for a brief conversation.\n\nBest regards,\n[Your Name]`
        };
        
        let text = templates[textType] || templates['article'];
        
        // Add length consideration
        if (maxLength && text.length > maxLength * 5) {
            text = text.substring(0, maxLength * 5) + '...';
        }
        
        return text + '\n\n---\n*Enhanced demo response with Pollinations AI integration available*';
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PollinationsTextGenerator, EnhancedTextGenerator };
}

// Global initialization
console.log('🌸 Pollinations AI Text Integration loaded successfully');
