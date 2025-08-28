# 🤖 Bot Not Working - Quick Fix Guide

## 🚨 Most Common Issues & Solutions

### 1. **Rate Limits** (Most Common)
**Problem**: Free Hugging Face API has very strict limits
**Symptoms**: 
- 429 error codes
- "Rate limit exceeded" messages
- Works sometimes, fails other times

**Solutions**:
- ✅ Get a free API key from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
- ✅ Wait 1-2 minutes between requests
- ✅ Use alternative services (Pollinations AI for images)

### 2. **Model Loading** (503 Errors)
**Problem**: AI models "sleep" when not used and take time to wake up
**Symptoms**:
- 503 "Service Unavailable" errors
- "Model is currently loading" messages

**Solutions**:
- ✅ Wait 1-2 minutes and try again
- ✅ Try a different model (distilgpt2 is usually faster)
- ✅ Use more popular models that stay active

### 3. **No API Key**
**Problem**: Many models now require authentication
**Symptoms**:
- 401 "Unauthorized" errors
- Silent failures
- Works in browser but not in your app

**Solutions**:
- ✅ Get free API key from Hugging Face
- ✅ Add `Authorization: Bearer hf_your_key` to headers
- ✅ Store API key in localStorage for reuse

### 4. **CORS Issues**
**Problem**: Browser blocks requests due to security policy
**Symptoms**:
- Network errors
- "CORS policy" error messages
- Works in Postman but not browser

**Solutions**:
- ✅ Use HTTPS instead of HTTP
- ✅ Run from web server, not file:// protocol
- ✅ Add proper headers to requests

### 5. **Wrong Request Format**
**Problem**: API expects specific JSON structure
**Symptoms**:
- 400 "Bad Request" errors
- Invalid input errors
- Unexpected response formats

**Solutions**:
- ✅ Check API documentation for each model
- ✅ Use correct parameters (max_new_tokens, temperature, etc.)
- ✅ Handle different response formats properly

## 🔧 Quick Diagnostic Steps

1. **Open the diagnostic tool**: `bot-diagnostic.html`
2. **Check system status**: Look for red errors
3. **Test your API key**: Enter it and click "Test API Key"
4. **Try individual bots**: Test text and image bots separately
5. **Check network**: Test connectivity and CORS issues

## 📋 Emergency Checklist

- [ ] Do you have internet connection?
- [ ] Are you using HTTPS or a web server?
- [ ] Do you have a valid Hugging Face API key?
- [ ] Have you tried waiting 1-2 minutes?
- [ ] Are there any JavaScript errors in console (F12)?
- [ ] Have you tried a different browser?

## 🆘 Still Not Working?

If bots still don't work after trying above:

1. **Run the diagnostic**: Open `bot-diagnostic.html`
2. **Check browser console**: Press F12, look for errors
3. **Try demo mode**: Should work even without API
4. **Test alternative services**: Pollinations AI, Lorem APIs
5. **Download diagnostic log**: Use the tool to get detailed info

## 💡 Pro Tips

- **GPT-2 and DistilGPT-2** are most reliable for text
- **Stable Diffusion v1-5** is most reliable for images
- **Always include error handling** for API failures
- **Use demo/fallback mode** when APIs fail
- **Cache API responses** when possible to avoid rate limits

## 🔑 Getting API Key (Free)

1. Go to [huggingface.co](https://huggingface.co)
2. Sign up for free account
3. Go to Settings > Access Tokens
4. Create new token with "Read" permissions
5. Copy the token (starts with `hf_`)
6. Add to your app's API key field

The API key gives you:
- Higher rate limits
- Access to more models  
- Priority processing
- Better reliability

Most issues are solved by getting an API key and handling the 503 "model loading" responses properly!
