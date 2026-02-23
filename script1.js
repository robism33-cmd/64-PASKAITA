const addcomentBtn = document.getElementById("addcommentBtn");
const commentInput = document.getElementById("commentText");
const commentList = document.getElementById("commentsContainer");

const apiUsers = "http://localhost:3003/users";
const apiComments = "http://localhost:3003/comments";

addcomentBtn.addEventListener("click", function () {
  const commentText = commentInput.value.trim();
  if (commentText !== "") {
    const commentItem = document.createElement("div");
    commentItem.classList.add("comment-item");

    commentItem.textContent = commentText;
    commentList.appendChild(commentItem);
    commentInput.value = "";
  }
});

function addComment() {
  const commentText = commentInput.value.trim();
  if (commentText !== "") {
    fetch(apiComments, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: commentText,
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        const commentItem = document.createElement("div");
        commentItem.classList.add("comment-item");
        commentItem.textContent = data.text;
        commentList.appendChild(commentItem);
        commentInput.value = "";
      })
      .catch((error) => {
        console.error("Error adding comment:", error);
      });
  }
}

function getComments() {
  fetch(apiComments)
    .then((response) => response.json())
    .then((data) => {
      data.forEach((comment) => {
        const commentItem = document.createElement("div");
        commentItem.classList.add("comment-item");
        commentItem.textContent = comment.text;
        commentList.appendChild(commentItem);
      });
    })
    .catch((error) => {
      console.error("Error fetching comments:", error);
    });
}
