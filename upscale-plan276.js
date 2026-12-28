// The heavy ink/edge pass is only split when the output has substantially
// more pixels than the actual 3D image. Full-resolution rendering is
// unchanged. This never reduces the selected scene or output resolution.
export function upscalePlan276(width,height,outputWidth,outputHeight){
 const scenePixels=Math.max(1,width*height),outputPixels=Math.max(1,outputWidth*outputHeight);
 return {split:scenePixels<=outputPixels*.52,scenePixels,outputPixels};
}
