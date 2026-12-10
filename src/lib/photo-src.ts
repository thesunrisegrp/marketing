/** Pexels ids are numbers; Unsplash ids are strings like "1611652022419-a9419f74343d". */
export const photoSrc = (id: number | string) =>
  typeof id === "number"
    ? `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`
    : `https://images.unsplash.com/photo-${id}`;
