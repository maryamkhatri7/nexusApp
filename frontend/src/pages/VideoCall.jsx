import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import {
  Mic, MicOff, Video, VideoOff, PhoneOff, Users, MessageSquare,
  Monitor, MonitorOff, Hand, Pin, PinOff, Send, X, Copy,
  Maximize2, Minimize2
} from 'lucide-react';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ]
};

export default function VideoCall() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const socketRef    = useRef(null);
  const localRef     = useRef(null);
  const localStream  = useRef(null);
  const screenStream = useRef(null);
  const peersRef     = useRef({});

  const [remoteStreams, setRemoteStreams] = useState({});
  const [participants, setParticipants]   = useState([]);
  const [audioOn, setAudioOn]             = useState(true);
  const [videoOn, setVideoOn]             = useState(true);
  const [sharing, setSharing]             = useState(false);
  const [connected, setConnected]         = useState(false);
  const [pinnedId, setPinnedId]           = useState(null);
  const [raisedHands, setRaisedHands]     = useState(new Set());
  const [myHandRaised, setMyHandRaised]   = useState(false);
  const [fullscreen, setFullscreen]       = useState(false);
  const [panel, setPanel]                 = useState(null);
  const [messages, setMessages]           = useState([]);
  const [chatInput, setChatInput]         = useState('');
  const [unread, setUnread]               = useState(0);

  useEffect(() => { startCall(); return () => cleanup(); }, []);

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStream.current = stream;
      if (localRef.current) localRef.current.srcObject = stream;

      const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');
      socketRef.current = socket;
      socket.emit('join-room', { roomId, userId: user._id, userName: user.name });
      setConnected(true);

      socket.on('existing-participants', (others) => {
        setParticipants(others);
        others.forEach(p => createPeer(p.socketId, true, stream));
      });
      socket.on('user-joined', ({ socketId, userName }) => {
        setParticipants(prev => [...prev.filter(p => p.socketId !== socketId), { socketId, userName }]);
        createPeer(socketId, false, stream);
      });
      socket.on('offer', async ({ from, offer }) => {
        const pc = peersRef.current[from] || createPeer(from, false, stream);
        await pc.setRemoteDescription(offer);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', { to: from, answer });
      });
      socket.on('answer', async ({ from, answer }) => {
        await peersRef.current[from]?.setRemoteDescription(answer);
      });
      socket.on('ice-candidate', ({ from, candidate }) => {
        peersRef.current[from]?.addIceCandidate(new RTCIceCandidate(candidate));
      });
      socket.on('user-left', (socketId) => {
        peersRef.current[socketId]?.close();
        delete peersRef.current[socketId];
        setRemoteStreams(prev => { const s = {...prev}; delete s[socketId]; return s; });
        setParticipants(prev => prev.filter(p => p.socketId !== socketId));
        setPinnedId(prev => prev === socketId ? null : prev);
      });
      socket.on('chat-message', (msg) => {
        setMessages(prev => [...prev, msg]);
        setUnread(prev => panel !== 'chat' ? prev + 1 : 0);
      });
      socket.on('hand-raised', ({ socketId, raised }) => {
        setRaisedHands(prev => {
          const next = new Set(prev);
          raised ? next.add(socketId) : next.delete(socketId);
          return next;
        });
      });
    } catch (err) {
      console.error('Media error:', err);
    }
  };

  const createPeer = (socketId, initiator, stream) => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    peersRef.current[socketId] = pc;
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate) socketRef.current?.emit('ice-candidate', { to: socketId, candidate: e.candidate });
    };
    pc.ontrack = (e) => {
      setRemoteStreams(prev => ({ ...prev, [socketId]: e.streams[0] }));
    };
    if (initiator) {
      pc.createOffer().then(offer => {
        pc.setLocalDescription(offer);
        socketRef.current?.emit('offer', { to: socketId, offer });
      });
    }
    return pc;
  };

  const cleanup = () => {
    socketRef.current?.emit('leave-room', roomId);
    socketRef.current?.disconnect();
    localStream.current?.getTracks().forEach(t => t.stop());
    screenStream.current?.getTracks().forEach(t => t.stop());
    Object.values(peersRef.current).forEach(pc => pc.close());
  };

  const toggleAudio = () => {
    const track = localStream.current?.getAudioTracks()[0];
    if (track) { track.enabled = !track.enabled; setAudioOn(track.enabled); }
  };

  const toggleVideo = () => {
    const track = localStream.current?.getVideoTracks()[0];
    if (track) { track.enabled = !track.enabled; setVideoOn(track.enabled); }
  };

  const toggleScreen = async () => {
    if (!sharing) {
      try {
        const ss = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        screenStream.current = ss;
        const screenTrack = ss.getVideoTracks()[0];
        Object.values(peersRef.current).forEach(pc => {
          const sender = pc.getSenders().find(s => s.track?.kind === 'video');
          sender?.replaceTrack(screenTrack);
        });
        if (localRef.current) localRef.current.srcObject = ss;
        setSharing(true);
        screenTrack.onended = stopScreen;
      } catch {}
    } else {
      stopScreen();
    }
  };

  const stopScreen = () => {
    screenStream.current?.getTracks().forEach(t => t.stop());
    const camTrack = localStream.current?.getVideoTracks()[0];
    if (camTrack) {
      Object.values(peersRef.current).forEach(pc => {
        const sender = pc.getSenders().find(s => s.track?.kind === 'video');
        sender?.replaceTrack(camTrack);
      });
    }
    if (localRef.current) localRef.current.srcObject = localStream.current;
    setSharing(false);
  };

  const toggleHand = () => {
    const raised = !myHandRaised;
    setMyHandRaised(raised);
    setRaisedHands(prev => {
      const next = new Set(prev);
      raised ? next.add('local') : next.delete('local');
      return next;
    });
    socketRef.current?.emit('raise-hand', { roomId, raised });
  };

  const openPanel = (p) => {
    setPanel(prev => prev === p ? null : p);
    if (p === 'chat') setUnread(0);
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    const msg = {
      id: Date.now(),
      senderId: user._id,
      senderName: user.name,
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    socketRef.current?.emit('chat-message', { roomId, ...msg });
    setMessages(prev => [...prev, msg]);
    setChatInput('');
  };

  const endCall = () => { cleanup(); navigate('/meetings'); };

  const totalCount = Object.keys(remoteStreams).length + 1;
  const gridClass = pinnedId ? 'vc-grid-pinned'
    : totalCount === 1 ? 'vc-grid-1'
    : totalCount === 2 ? 'vc-grid-2'
    : totalCount <= 4 ? 'vc-grid-4'
    : 'vc-grid-many';

  return (
    <div className={`vc-root${fullscreen ? ' vc-fullscreen' : ''}`}>
      {/* Header */}
      <div className="vc-header">
        <div className="vc-header-left">
          <span className="vc-header-title">Nexus Meeting</span>
          <span className="vc-room-id">
            Room: <b>{roomId}</b>
            <button onClick={() => navigator.clipboard.writeText(roomId)}><Copy size={11}/></button>
          </span>
        </div>
        <div className="vc-header-right">
          {myHandRaised && <span className="vc-hand-badge">✋ Hand raised</span>}
          <span className="vc-p-count"><Users size={12}/>{totalCount} participant{totalCount !== 1 ? 's' : ''}</span>
          <button className="vc-icon-btn" onClick={() => setFullscreen(f => !f)}>
            {fullscreen ? <Minimize2 size={15}/> : <Maximize2 size={15}/>}
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="vc-body">
        {/* Grid area */}
        <div className={`vc-grid-area${panel ? ' vc-grid-shrink' : ''}`}>
          {pinnedId ? (
            <div className="vc-pinned-layout">
              <div className="vc-pinned-main">
                {pinnedId === 'local'
                  ? <LocalTile videoRef={localRef} name={user.name} audioOn={audioOn} videoOn={videoOn} sharing={sharing} handRaised={myHandRaised} pinned onPin={() => setPinnedId(null)}/>
                  : <RemoteTile socketId={pinnedId} stream={remoteStreams[pinnedId]} name={participants.find(p=>p.socketId===pinnedId)?.userName} handRaised={raisedHands.has(pinnedId)} pinned onPin={() => setPinnedId(null)}/>
                }
              </div>
              <div className="vc-thumbnail-strip">
                {pinnedId !== 'local' && (
                  <div className="vc-thumb" onClick={() => setPinnedId('local')}>
                    <LocalTile videoRef={null} name={user.name} audioOn={audioOn} videoOn={videoOn} sharing={sharing} handRaised={myHandRaised} thumb/>
                  </div>
                )}
                {Object.entries(remoteStreams).filter(([sid]) => sid !== pinnedId).map(([sid, stream]) => (
                  <div key={sid} className="vc-thumb" onClick={() => setPinnedId(sid)}>
                    <RemoteTile socketId={sid} stream={stream} name={participants.find(p=>p.socketId===sid)?.userName} handRaised={raisedHands.has(sid)} thumb/>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={`vc-grid ${gridClass}`}>
              <LocalTile videoRef={localRef} name={user.name} audioOn={audioOn} videoOn={videoOn} sharing={sharing} handRaised={myHandRaised} onPin={() => setPinnedId('local')}/>
              {Object.entries(remoteStreams).map(([sid, stream]) => (
                <RemoteTile key={sid} socketId={sid} stream={stream} name={participants.find(p=>p.socketId===sid)?.userName} handRaised={raisedHands.has(sid)} onPin={() => setPinnedId(sid)}/>
              ))}
              {Object.keys(remoteStreams).length === 0 && connected && (
                <div className="vc-waiting">
                  <Users size={32} className="text-gray-600 mx-auto mb-2"/>
                  <p className="text-gray-400 text-sm">Waiting for others to join…</p>
                  <p className="text-gray-600 text-xs mt-1">Room: <b>{roomId}</b></p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Side panel */}
        {panel && (
          <div className="vc-panel">
            <div className="vc-panel-header">
              <span>{panel === 'chat' ? '💬 In-call Chat' : '👥 Participants'}</span>
              <button className="vc-icon-btn" onClick={() => setPanel(null)}><X size={15}/></button>
            </div>
            {panel === 'chat' && (
              <ChatPanel messages={messages} myId={user._id} input={chatInput} onInput={setChatInput} onSend={sendMessage}/>
            )}
            {panel === 'participants' && (
              <ParticipantsPanel participants={participants} raisedHands={raisedHands} me={user} myHandRaised={myHandRaised}/>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="vc-controls">
        <div className="vc-ctrl-group">
          <CtrlBtn active={!audioOn} danger={!audioOn} onClick={toggleAudio} label={audioOn ? 'Mute' : 'Unmute'} icon={audioOn ? <Mic size={18}/> : <MicOff size={18}/>}/>
          <CtrlBtn active={!videoOn} danger={!videoOn} onClick={toggleVideo} label={videoOn ? 'Stop Video' : 'Start Video'} icon={videoOn ? <Video size={18}/> : <VideoOff size={18}/>}/>
          <CtrlBtn active={sharing} onClick={toggleScreen} label={sharing ? 'Stop Share' : 'Share Screen'} icon={sharing ? <MonitorOff size={18}/> : <Monitor size={18}/>}/>
          <CtrlBtn active={myHandRaised} onClick={toggleHand} label={myHandRaised ? 'Lower Hand' : 'Raise Hand'} icon={<Hand size={18}/>}/>
        </div>
        <button className="vc-end-btn" onClick={endCall}><PhoneOff size={20}/></button>
        <div className="vc-ctrl-group">
          <CtrlBtn active={panel === 'chat'} onClick={() => openPanel('chat')} label="Chat" icon={<MessageSquare size={18}/>} badge={unread > 0 ? unread : null}/>
          <CtrlBtn active={panel === 'participants'} onClick={() => openPanel('participants')} label="People" icon={<Users size={18}/>}/>
        </div>
      </div>
    </div>
  );
}

function LocalTile({ videoRef, name, audioOn, videoOn, sharing, handRaised, onPin, pinned, thumb }) {
  const internalRef = useRef();
  const ref = videoRef || internalRef;
  return (
    <div className={`vc-tile${pinned ? ' vc-tile-pinned' : ''}${thumb ? ' vc-tile-thumb' : ''}`}>
      <video ref={ref} autoPlay playsInline muted className="vc-video vc-video-mirror"/>
      {!videoOn && <div className="vc-video-off"><div className="vc-avatar-fallback">{name?.charAt(0).toUpperCase()}</div></div>}
      <div className="vc-tile-label">
        {!audioOn && <MicOff size={10} className="text-red-400"/>}
        {sharing && <Monitor size={10} className="text-teal-400"/>}
        {handRaised && <span>✋</span>}
        <span>{name} (you)</span>
      </div>
      {!thumb && onPin && <button className="vc-pin-btn" onClick={onPin}>{pinned ? <PinOff size={12}/> : <Pin size={12}/>}</button>}
    </div>
  );
}

function RemoteTile({ socketId, stream, name, handRaised, onPin, pinned, thumb }) {
  const ref = useRef();
  useEffect(() => { if (ref.current && stream) ref.current.srcObject = stream; }, [stream]);
  return (
    <div className={`vc-tile${pinned ? ' vc-tile-pinned' : ''}${thumb ? ' vc-tile-thumb' : ''}`}>
      <video ref={ref} autoPlay playsInline className="vc-video"/>
      {!stream && <div className="vc-video-off"><div className="vc-avatar-fallback">{name?.charAt(0).toUpperCase()}</div></div>}
      <div className="vc-tile-label">
        {handRaised && <span>✋</span>}
        <span>{name || 'Participant'}</span>
      </div>
      {!thumb && onPin && <button className="vc-pin-btn" onClick={onPin}>{pinned ? <PinOff size={12}/> : <Pin size={12}/>}</button>}
    </div>
  );
}

function ChatPanel({ messages, myId, input, onInput, onSend }) {
  const bottomRef = useRef();
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  return (
    <div className="vc-chat">
      <div className="vc-chat-messages">
        {messages.length === 0 && <p className="vc-chat-empty">No messages yet. Say hi!</p>}
        {messages.map(m => (
          <div key={m.id} className={`vc-chat-msg${m.senderId === myId ? ' vc-chat-mine' : ''}`}>
            {m.senderId !== myId && <p className="vc-chat-sender">{m.senderName}</p>}
            <div className="vc-chat-bubble">{m.text}</div>
            <p className="vc-chat-time">{m.time}</p>
          </div>
        ))}
        <div ref={bottomRef}/>
      </div>
      <div className="vc-chat-input-row">
        <input className="vc-chat-input" placeholder="Message…" value={input} onChange={e => onInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSend()}/>
        <button className="vc-chat-send" onClick={onSend} disabled={!input.trim()}><Send size={14}/></button>
      </div>
    </div>
  );
}

function ParticipantsPanel({ participants, raisedHands, me, myHandRaised }) {
  return (
    <div className="vc-p-list">
      <div className="vc-p-row">
        <div className="vc-p-avatar">{me.name?.charAt(0).toUpperCase()}</div>
        <div className="flex-1">
          <p className="vc-p-name">{me.name} <span className="vc-p-you">(you)</span></p>
          <p className="vc-p-role">{me.role}</p>
        </div>
        {myHandRaised && <span>✋</span>}
      </div>
      {participants.map(p => (
        <div key={p.socketId} className="vc-p-row">
          <div className="vc-p-avatar">{p.userName?.charAt(0).toUpperCase()}</div>
          <p className="vc-p-name flex-1">{p.userName}</p>
          {raisedHands.has(p.socketId) && <span>✋</span>}
        </div>
      ))}
    </div>
  );
}

function CtrlBtn({ onClick, label, icon, danger, active, badge }) {
  return (
    <button
      className={`vc-ctrl-btn${danger ? ' vc-ctrl-danger' : ''}${active ? ' vc-ctrl-active' : ''}`}
      onClick={onClick} title={label}
    >
      <span className="vc-ctrl-icon">{icon}</span>
      <span className="vc-ctrl-label">{label}</span>
      {badge && <span className="vc-ctrl-badge">{badge}</span>}
    </button>
  );
}
