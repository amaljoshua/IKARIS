/** Capture once, analyze that immutable image, then display that exact image.
 * MediaPipe is synchronous, but the underlying video keeps advancing while it runs.
 */
export function captureAndAnalyze<T>(video:HTMLVideoElement,snapshot:HTMLCanvasElement,display:HTMLCanvasElement,analyze:(frame:HTMLCanvasElement)=>T):T {
 const width=video.videoWidth,height=video.videoHeight;
 if(!width||!height)throw new Error('Camera frame is unavailable.');
 if(snapshot.width!==width||snapshot.height!==height){snapshot.width=width;snapshot.height=height;}
 const input=snapshot.getContext('2d',{willReadFrequently:true});if(!input)throw new Error('Camera frame canvas is unavailable.');
 input.drawImage(video,0,0,width,height);
 const result=analyze(snapshot);
 if(display.width!==width||display.height!==height){display.width=width;display.height=height;}
 const output=display.getContext('2d');if(!output)throw new Error('Camera display canvas is unavailable.');
 output.drawImage(snapshot,0,0);
 return result;
}
