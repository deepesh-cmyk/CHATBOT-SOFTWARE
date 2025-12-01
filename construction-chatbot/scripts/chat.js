// Chat functionality
const chat = {
    messages: [],
    plotData: null,
    
    init() {
        this.messages = utils.loadFromStorage('chatMessages') || [];
        this.plotData = utils.loadFromStorage('plotData') || {};
        console.log('Chat initialized with', this.messages.length, 'messages');
    },
    
    addMessage(role, content) {
        const msg = { 
            id: utils.generateId(),
            role: role, 
            content: content, 
            timestamp: new Date().toISOString() 
        };
        this.messages.push(msg);
        utils.saveToStorage('chatMessages', this.messages);
        console.log('Message added:', msg);
        return msg;
    },
    
    getMessages() {
        return this.messages;
    },
    
    clearMessages() {
        this.messages = [];
        utils.removeFromStorage('chatMessages');
        console.log('Chat cleared');
    },
    
    setPlotData(data) {
        this.plotData = data;
        utils.saveToStorage('plotData', data);
        console.log('Plot data saved:', data);
    },
    
    getPlotData() {
        return this.plotData || {
            width: 15,
            length: 25,
            buildingArea: 200,
            gardenArea: 50,
            parkingArea: 30,
            floors: 2,
            buildingType: 'residential'
        };
    }
};

// Initialize chat when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => chat.init());
} else {
    chat.init();
}

class ChatUI {
    constructor() {
        this.messages = [];
        this.isLoading = false;
        this.init();
    }

    init() {
        this.loadMessages();
        this.initEventListeners();
    }

    initEventListeners() {
        const sendBtn = document.getElementById('send-btn');
        const chatInput = document.getElementById('chat-input');
        const fileUploadBtn = document.getElementById('file-upload-btn');
        const voiceInputBtn = document.getElementById('voice-input-btn');

        // Send message on button click
        sendBtn.addEventListener('click', () => {
            this.sendMessage();
        });

        // Send message on Enter key (but allow Shift+Enter for new line)
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // File upload
        fileUploadBtn.addEventListener('click', () => {
            this.triggerFileUpload();
        });

        // Voice input
        voiceInputBtn.addEventListener('click', () => {
            this.toggleVoiceInput();
        });

        // Auto-resize textarea
        chatInput.addEventListener('input', () => {
            this.autoResizeTextarea(chatInput);
        });
    }

    autoResizeTextarea(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }

    loadMessages() {
        const savedMessages = utils.loadFromStorage('chatMessages');
        if (savedMessages && savedMessages.length > 0) {
            this.messages = savedMessages;
            this.renderMessages();
        } else {
            // Add welcome message
            this.addMessage({
                id: utils.generateId(),
                content: "Hello! I'm your AI architect. Describe your dream building - plot dimensions, rooms, style, and any special requirements. I'll create a 3D design for you!",
                sender: 'bot',
                timestamp: new Date(),
                type: 'text'
            });
        }
    }

    addMessage(message) {
        this.messages.push(message);
        this.saveMessages();
        this.renderMessage(message);
    }

    saveMessages() {
        utils.saveToStorage('chatMessages', this.messages);
    }

    renderMessages() {
        const messagesContainer = document.getElementById('chat-messages');
        messagesContainer.innerHTML = '';
        
        this.messages.forEach(message => {
            this.renderMessage(message);
        });
        
        this.scrollToBottom();
    }

    renderMessage(message) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageElement = this.createMessageElement(message);
        messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender}`;
        messageDiv.id = `message-${message.id}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = message.sender === 'bot' ? 
            '<i class="fas fa-robot"></i>' : 
            '<i class="fas fa-user"></i>';

        const content = document.createElement('div');
        content.className = 'message-content';

        const text = document.createElement('p');
        text.textContent = message.content;

        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = utils.formatTime(message.timestamp);

        content.appendChild(text);
        
        if (message.type === 'design') {
            const designPreview = document.createElement('div');
            designPreview.className = 'design-preview';
            designPreview.innerHTML = `
                <div class="design-badge">
                    🏗️ 3D Design Generated
                </div>
            `;
            content.appendChild(designPreview);
        }

        content.appendChild(time);

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);

        return messageDiv;
    }

    async sendMessage() {
        const chatInput = document.getElementById('chat-input');
        const message = chatInput.value.trim();

        if (!message || this.isLoading) return;

        // Add user message
        const userMessage = {
            id: utils.generateId(),
            content: message,
            sender: 'user',
            timestamp: new Date(),
            type: 'text'
        };

        this.addMessage(userMessage);
        chatInput.value = '';
        this.autoResizeTextarea(chatInput);

        // Show typing indicator
        this.showTypingIndicator();

        // Process message and get AI response
        try {
            const response = await this.processMessage(message);
            
            // Remove typing indicator
            this.removeTypingIndicator();
            
            // Add bot response
            this.addMessage({
                id: utils.generateId(),
                content: response.explanation,
                sender: 'bot',
                timestamp: new Date(),
                type: response.design ? 'design' : 'text',
                designData: response.design
            });

            // If design was generated, update the design viewer
            if (response.design) {
                this.updateDesignViewer(response.design, response.interiorDesigns);
            }

        } catch (error) {
            this.removeTypingIndicator();
            console.error('Error processing message:', error);
            
            this.addMessage({
                id: utils.generateId(),
                content: "I apologize, but I'm having trouble processing your request. Please try again.",
                sender: 'bot',
                timestamp: new Date(),
                type: 'text'
            });
        }
    }

    showTypingIndicator() {
        this.isLoading = true;
        const messagesContainer = document.getElementById('chat-messages');
        
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message bot';
        typingIndicator.id = 'typing-indicator';
        
        typingIndicator.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingIndicator);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        this.isLoading = false;
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async processMessage(message) {
        // Simulate API call to AI service
        await utils.simulateAPICall(2000 + Math.random() * 1000);

        // Extract information from message
        const dimensions = utils.extractDimensions(message);
        const rooms = utils.extractRooms(message);
        
        // Get plot data from input form
        const plotData = this.getPlotData();
        
        // Simple rule-based response generation
        let response = {
            explanation: '',
            design: null,
            interiorDesigns: []
        };

        // Check if message contains design request keywords
        const designKeywords = ['design', 'create', 'build', 'make', 'plan', 'layout', 'blueprint'];
        const isDesignRequest = designKeywords.some(keyword => 
            message.toLowerCase().includes(keyword)
        );

        if (isDesignRequest || dimensions.length > 0 || rooms.length > 0) {
            // Generate design response
            response = this.generateDesignResponse(message, dimensions, rooms, plotData);
        } else {
            // Generate general response
            response.explanation = this.generateGeneralResponse(message);
        }

        return response;
    }

    getPlotData() {
        return {
            width: parseFloat(document.getElementById('plot-width').value) || 0,
            length: parseFloat(document.getElementById('plot-length').value) || 0,
            roadWidth: parseFloat(document.getElementById('road-width').value) || 0,
            buildingArea: parseFloat(document.getElementById('building-area').value) || 0,
            gardenArea: parseFloat(document.getElementById('garden-area').value) || 0,
            parkingArea: parseFloat(document.getElementById('parking-area').value) || 0,
            buildingType: document.getElementById('building-type').value,
            floors: parseInt(document.getElementById('floors').value) || 1
        };
    }

    generateDesignResponse(message, dimensions, rooms, plotData) {
        const totalArea = utils.calculatePlotArea(plotData.width, plotData.length);
        
        // Create design object
        const design = {
            id: utils.generateId(),
            style: this.determineStyle(message),
            floors: plotData.floors,
            rooms: rooms.length > 0 ? rooms[0].count : 3,
            totalArea: plotData.buildingArea || Math.floor(totalArea * 0.6),
            features: this.extractFeatures(message),
            layout: this.generateLayout(rooms, plotData),
            materials: this.determineMaterials(message),
            timestamp: new Date().toISOString()
        };

        // Generate interior designs
        const interiorDesigns = this.generateInteriorDesigns(design.style, rooms);

        // Generate explanation
        const explanation = this.generateDesignExplanation(design, plotData);

        return {
            explanation,
            design,
            interiorDesigns
        };
    }

    determineStyle(message) {
        const messageLower = message.toLowerCase();
        if (messageLower.includes('modern') || messageLower.includes('contemporary')) {
            return 'modern';
        } else if (messageLower.includes('traditional') || messageLower.includes('classic')) {
            return 'traditional';
        } else if (messageLower.includes('minimal') || messageLower.includes('simple')) {
            return 'minimalist';
        } else if (messageLower.includes('luxury') || messageLower.includes('premium')) {
            return 'luxury';
        } else {
            return 'contemporary';
        }
    }

    extractFeatures(message) {
        const features = [];
        const messageLower = message.toLowerCase();
        
        if (messageLower.includes('garden') || messageLower.includes('lawn')) {
            features.push('garden');
        }
        if (messageLower.includes('parking') || messageLower.includes('garage')) {
            features.push('parking');
        }
        if (messageLower.includes('balcony') || messageLower.includes('terrace')) {
            features.push('balcony');
        }
        if (messageLower.includes('swimming') || messageLower.includes('pool')) {
            features.push('swimming pool');
        }
        
        return features.length > 0 ? features : ['garden', 'parking'];
    }

    generateLayout(rooms, plotData) {
        const roomCount = rooms.length > 0 ? rooms[0].count : 3;
        
        return {
            type: 'open-plan',
            bedrooms: roomCount,
            bathrooms: Math.min(roomCount, 3),
            livingArea: true,
            kitchen: true,
            diningArea: true
        };
    }

    determineMaterials(message) {
        const messageLower = message.toLowerCase();
        
        if (messageLower.includes('brick') || messageLower.includes('traditional')) {
            return ['brick', 'concrete', 'wood'];
        } else if (messageLower.includes('glass') || messageLower.includes('modern')) {
            return ['glass', 'steel', 'concrete'];
        } else if (messageLower.includes('wood') || messageLower.includes('natural')) {
            return ['wood', 'stone', 'glass'];
        } else {
            return ['concrete', 'glass', 'composite materials'];
        }
    }

    generateInteriorDesigns(style, rooms) {
        const roomCount = rooms.length > 0 ? rooms[0].count : 3;
        const designs = [];
        
        const styles = {
            modern: ['Minimalist', 'Contemporary', 'Industrial'],
            traditional: ['Classic', 'Vintage', 'Heritage'],
            minimalist: ['Scandinavian', 'Japanese', 'Simple'],
            luxury: ['Premium', 'Elegant', 'Opulent'],
            contemporary: ['Modern', 'Eclectic', 'Transitional']
        };
        
        const roomTypes = ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Dining Room'];
        
        for (let i = 0; i < 3; i++) {
            designs.push({
                id: utils.generateId(),
                style: styles[style][i] || styles.contemporary[i],
                roomType: roomTypes[i % roomTypes.length],
                imageUrl: `assets/images/interior-${style}-${i + 1}.jpg`,
                description: `${styles[style][i] || styles.contemporary[i]} style ${roomTypes[i % roomTypes.length]} design`
            });
        }
        
        return designs;
    }

    generateDesignExplanation(design, plotData) {
        return `I've created a ${design.style} style ${plotData.buildingType} building with ${design.floors} floor(s) and ${design.rooms} bedrooms. 
        The total built-up area is ${design.totalArea} square meters, featuring ${design.features.join(', ')}. 
        The design efficiently utilizes your ${plotData.width}x${plotData.length} meter plot while maintaining proper setbacks and following construction best practices.
        
        Key features:
        • ${design.floors} floor${design.floors > 1 ? 's' : ''} with optimized space utilization
        • ${design.rooms} bedroom${design.rooms > 1 ? 's' : ''} with attached bathrooms
        • Modern ${design.materials.join(', ')} construction
        • ${design.features.includes('garden') ? 'Beautiful garden space' : 'Landscaped outdoor areas'}
        • ${design.features.includes('parking') ? 'Adequate parking facilities' : 'Vehicle accommodation'}
        
        The design follows all necessary building codes and regulations for your area.`;
    }

    generateGeneralResponse(message) {
        const responses = [
            "I understand you're interested in construction planning. Could you provide more details about your project?",
            "To help you design the perfect building, I'll need some information about your plot and requirements.",
            "I specialize in creating architectural designs based on your specific needs. Tell me about your project!",
            "Let's work together to create your dream building. What are the dimensions of your plot and what type of building do you need?",
            "I can help you design residential, commercial, or mixed-use buildings. What's your vision?"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    updateDesignViewer(design, interiorDesigns) {
        // Switch to design tab
        window.app.switchTab('design');
        
        // Update design viewer content
        const designViewer = document.querySelector('.design-viewer');
        designViewer.classList.remove('empty');
        
        // In a real application, this would render a 3D model
        // For this demo, we'll just update the specifications
        designViewer.innerHTML = `
            <div class="viewer-container">
                <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: var(--text-secondary);">
                    <div style="text-align: center;">
                        <i class="fas fa-cube" style="font-size: 4rem; margin-bottom: 1rem; color: var(--primary-violet);"></i>
                        <h3>3D Design Visualization</h3>
                        <p>In a full implementation, this would show an interactive 3D model</p>
                    </div>
                </div>
            </div>
            
            <div class="design-details">
                <h3>Design Specifications</h3>
                <div class="specs-grid">
                    <div class="spec-item">
                        <label>Total Area</label>
                        <span>${design.totalArea} sqm</span>
                    </div>
                    <div class="spec-item">
                        <label>Floors</label>
                        <span>${design.floors}</span>
                    </div>
                    <div class="spec-item">
                        <label>Rooms</label>
                        <span>${design.rooms}</span>
                    </div>
                    <div class="spec-item">
                        <label>Style</label>
                        <span>${design.style}</span>
                    </div>
                </div>
            </div>
            
            ${interiorDesigns.length > 0 ? `
            <div class="interior-designs">
                <h4>Suggested Interior Designs</h4>
                <div class="interior-grid">
                    ${interiorDesigns.map(design => `
                        <div class="interior-card">
                            <div class="interior-image">
                                <i class="fas fa-home"></i>
                            </div>
                            <div class="interior-info">
                                <span class="style">${design.style}</span>
                                <span class="room">${design.roomType}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ` : ''}
        `;
    }

    triggerFileUpload() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*,.pdf,.dwg';
        fileInput.style.display = 'none';
        
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFileUpload(file);
            }
        });
        
        document.body.appendChild(fileInput);
        fileInput.click();
        document.body.removeChild(fileInput);
    }

    async handleFileUpload(file) {
        utils.showNotification(`Uploaded: ${file.name}`, 'success');
        
        // Simulate file processing
        this.showTypingIndicator();
        await utils.simulateAPICall(1500);
        this.removeTypingIndicator();
        
        this.addMessage({
            id: utils.generateId(),
            content: `I've received your file "${file.name}". I'll use this as reference for your design.`,
            sender: 'bot',
            timestamp: new Date(),
            type: 'text'
        });
    }

    toggleVoiceInput() {
        utils.showNotification('Voice input would be available in a full implementation', 'info');
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('chat-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    clearChat() {
        this.messages = [];
        utils.removeFromStorage('chatMessages');
        this.renderMessages();
        
        // Add welcome message
        this.addMessage({
            id: utils.generateId(),
            content: "Hello! I'm your AI architect. Describe your dream building - plot dimensions, rooms, style, and any special requirements. I'll create a 3D design for you!",
            sender: 'bot',
            timestamp: new Date(),
            type: 'text'
        });
    }
}