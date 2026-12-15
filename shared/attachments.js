export const attachmentLimit = 6 * 1024 * 1024

export const attachmentTypes = {
 jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
 gif: 'image/gif', heic: 'image/heic', mp4: 'video/mp4', mov: 'video/quicktime',
 webm: 'video/webm', m4a:'audio/mp4', weba:'audio/webm', oga:'audio/ogg', pdf: 'application/pdf', txt: 'text/plain',
 docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
 pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}

export function validateAttachment(file) {
 const type = attachmentTypes[file.name.split('.').pop()?.toLowerCase()]
 if (!Object.values(attachmentTypes).includes(type)) throw Error('Choose a supported photo, video or document.')
 if (!file.size || file.size > attachmentLimit) throw Error('Choose a file between 1 byte and 6 MB.')
 return type
}
