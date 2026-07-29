const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');

const targetOff = `        // Re-call everyone with the camera stream
        if (peerManagerRef.current) {
           // A real app would use replaceTrack on existing calls, but for simplicity here
           // we could just restart the peer manager or iterate calls
           // peerManagerRef.current.replaceTrack(streamRef.current.getVideoTracks()[0]);
        }`;

const replaceOff = `        // Re-call everyone with the camera stream
        if (peerManagerRef.current && streamRef.current) {
           peerManagerRef.current.replaceStream(streamRef.current);
        }`;

code = code.replace(targetOff, replaceOff);

const targetOn = `      setIsScreenSharing(true);
      
      // Update peers
      // A real app would use replaceTrack on existing calls
      
    } catch (e) {`;

const replaceOn = `      setIsScreenSharing(true);
      
      // Update peers
      if (peerManagerRef.current) {
        const currentAudio = streamRef.current?.getAudioTracks()[0];
        const newStream = new MediaStream([screenTrack]);
        if (currentAudio) newStream.addTrack(currentAudio);
        peerManagerRef.current.replaceStream(newStream);
      }
      
    } catch (e) {`;

code = code.replace(targetOn, replaceOn);

fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');

console.log("Updated StudyRoom.tsx screenshare toggles");
