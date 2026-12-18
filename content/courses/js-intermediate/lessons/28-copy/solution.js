function addTag(post, tag) {
  if (post.tags.includes(tag)) {
    return { ...post, tags: [...post.tags] };
  }
  return { ...post, tags: [...post.tags, tag] };
}

const post = { title: "日記", tags: ["js"] };
const next = addTag(post, "css");
console.log(post.tags);
console.log(next.tags);
