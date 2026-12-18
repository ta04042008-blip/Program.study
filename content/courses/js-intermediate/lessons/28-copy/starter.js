function addTag(post, tag) {
  // スプレッドで、記事も tags も新しく作りましょう
  post.tags.push(tag);
  return post;
}

const post = { title: "日記", tags: ["js"] };
const next = addTag(post, "css");
console.log(post.tags);
console.log(next.tags);
