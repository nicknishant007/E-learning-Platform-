// Setup Socket.IO handlers for real-time features
export const setupSocketHandlers = (io) => {
  console.log('🔌 Socket.IO handlers initialized');

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join user to their personal room
    socket.on('join-user-room', (userId) => {
      socket.join(`user:${userId}`);
      console.log(`User ${userId} joined their personal room`);
    });

    // Join course room for live sessions
    socket.on('join-course', (courseId) => {
      socket.join(`course:${courseId}`);
      socket.to(`course:${courseId}`).emit('user-joined-course', {
        userId: socket.userId,
        message: 'A user joined the course'
      });
    });

    // Leave course room
    socket.on('leave-course', (courseId) => {
      socket.leave(`course:${courseId}`);
      socket.to(`course:${courseId}`).emit('user-left-course', {
        userId: socket.userId,
        message: 'A user left the course'
      });
    });

    // Handle AI chat messages
    socket.on('ai-chat', async (data) => {
      try {
        // TODO: Process with actual AI service
        const response = {
          id: Date.now(),
          message: `You asked: "${data.message}". This is a placeholder response from your AI tutor.`,
          timestamp: new Date(),
          type: 'ai-response'
        };

        socket.emit('ai-chat-response', response);
      } catch (error) {
        socket.emit('ai-chat-error', {
          message: 'Sorry, I encountered an error. Please try again.'
        });
      }
    });

    // Handle live lesson interactions
    socket.on('lesson-question', (data) => {
      // Broadcast question to instructor
      socket.to(`course:${data.courseId}`).emit('student-question', {
        question: data.question,
        studentId: socket.userId,
        lessonId: data.lessonId,
        timestamp: new Date()
      });
    });

    // Handle lesson progress updates
    socket.on('lesson-progress', (data) => {
      // Broadcast progress to course participants
      socket.to(`course:${data.courseId}`).emit('student-progress-update', {
        studentId: socket.userId,
        lessonId: data.lessonId,
        progress: data.progress,
        timestamp: new Date()
      });
    });

    // Handle collaborative notes
    socket.on('note-update', (data) => {
      socket.to(`course:${data.courseId}`).emit('note-updated', {
        noteId: data.noteId,
        content: data.content,
        userId: socket.userId,
        timestamp: new Date()
      });
    });

    // Handle typing indicators for chat
    socket.on('typing-start', (data) => {
      socket.to(`course:${data.courseId}`).emit('user-typing', {
        userId: socket.userId,
        type: 'start'
      });
    });

    socket.on('typing-stop', (data) => {
      socket.to(`course:${data.courseId}`).emit('user-typing', {
        userId: socket.userId,
        type: 'stop'
      });
    });

    // Handle video synchronization for group study
    socket.on('video-sync', (data) => {
      socket.to(`course:${data.courseId}`).emit('video-sync-update', {
        action: data.action, // play, pause, seek
        timestamp: data.timestamp,
        userId: socket.userId
      });
    });

    // Handle quiz collaboration
    socket.on('quiz-start', (data) => {
      socket.to(`course:${data.courseId}`).emit('quiz-started', {
        quizId: data.quizId,
        userId: socket.userId,
        timestamp: new Date()
      });
    });

    // Handle real-time notifications
    socket.on('send-notification', (data) => {
      // Send to specific user
      if (data.userId) {
        socket.to(`user:${data.userId}`).emit('notification', {
          title: data.title,
          message: data.message,
          type: data.type,
          timestamp: new Date()
        });
      }
      // Send to course participants
      else if (data.courseId) {
        socket.to(`course:${data.courseId}`).emit('notification', {
          title: data.title,
          message: data.message,
          type: data.type,
          timestamp: new Date()
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      
      // Notify all joined rooms about disconnection
      socket.rooms.forEach(room => {
        if (room.startsWith('course:')) {
          socket.to(room).emit('user-disconnected', {
            userId: socket.userId,
            timestamp: new Date()
          });
        }
      });
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
      socket.emit('error', {
        message: 'Connection error occurred',
        timestamp: new Date()
      });
    });
  });

  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // TODO: Verify JWT token and get user info
      // For now, we'll just set a placeholder user ID
      socket.userId = 'placeholder-user-id';
      
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });
};

// Helper functions for emitting events from other parts of the application
export const emitToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data);
};

export const emitToCourse = (io, courseId, event, data) => {
  io.to(`course:${courseId}`).emit(event, data);
};

export const emitToAllUsers = (io, event, data) => {
  io.emit(event, data);
};
