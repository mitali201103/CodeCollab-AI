class CollabClient {
  constructor(roomId, handlers) {
    this.roomId = roomId;
    this.handlers = handlers;
    this.ws = null;
    this.userId = this.generateUserId();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  generateUserId() {
    return 'user_' + Math.random().toString(36).substr(2, 9);
  }

  connect() {
    const wsUrl = `ws://localhost:3001/collab?room=${this.roomId}`;
    
    try {
      this.ws = new WebSocket(wsUrl);
      
      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        
        // Send join message
        this.send({
          type: 'join',
          userId: this.userId,
          timestamp: Date.now()
        });
      };
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (err) {
          console.error('Failed to parse message:', err);
        }
      };
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
      
      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.attemptReconnect();
      };
    } catch (err) {
      console.error('Failed to create WebSocket:', err);
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Reconnecting... attempt ${this.reconnectAttempts}`);
      setTimeout(() => this.connect(), 2000 * this.reconnectAttempts);
    }
  }

  handleMessage(data) {
    switch (data.type) {
      case 'welcome':
        console.log('Welcome to room:', data.roomId);
        break;
      case 'edit':
        if (this.handlers.onEdit && data.userId !== this.userId) {
          this.handlers.onEdit(data);
        }
        break;
      case 'cursor':
        if (this.handlers.onCursor && data.userId !== this.userId) {
          this.handlers.onCursor(data);
        }
        break;
      case 'join':
        if (this.handlers.onUserJoin && data.userId !== this.userId) {
          this.handlers.onUserJoin(data);
        }
        break;
      default:
        console.log('Unknown message type:', data.type);
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  sendEdit(content, fileName) {
    this.send({
      type: 'edit',
      userId: this.userId,
      content,
      fileName,
      timestamp: Date.now()
    });
  }

  sendCursor(position) {
    this.send({
      type: 'cursor',
      userId: this.userId,
      position,
      timestamp: Date.now()
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

export default CollabClient;
