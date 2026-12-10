'use strict';

let boards = lget('threadly.boards', []);
let selectedBoardId = boards[0] ? boards[0].id : undefined;

const saveBoards = () => {
  lset('threadly.boards', boards);
};

const renderCollage = (boardItems) => {
  const slots = [0, 1, 2, 3];
  const cells = slots.map((index) => {
    const item = boardItems[index];
    if (item) {
      return `<img loading="lazy" src="${esc(item.img)}" alt="">`;
    }
    return '<i></i>';
  });
  return `<div class="collage">${cells.join('')}</div>`;
};

const renderBoardsList = () => {
  const boardsEl = $('#boards');
  if (!boardsEl) {
    return;
  }

  if (boards.length === 0) {
    boardsEl.innerHTML = '<p class="empty">No boards yet. Create one above.</p>';
    return;
  }

  const htmlCards = boards.map((board) => {
    const boardItems = board.ids.map(byId).filter(Boolean).slice(0, 4);
    const activeClass = board.id === selectedBoardId ? 'on' : '';
    const collageHtml = renderCollage(boardItems);

    return `
      <div class="bcard ${activeClass}" data-b="${board.id}">
        ${collageHtml}
        <b>${esc(board.name)}</b>
        <small>${board.ids.length} pins</small>
        <button class="icon" data-del="${board.id}">Delete</button>
      </div>
    `;
  });

  boardsEl.innerHTML = htmlCards.join('');
};

const renderSavedPicker = () => {
  const pickEl = $('#pick');
  if (!pickEl) {
    return;
  }

  const activeBoard = boards.find((board) => board.id === selectedBoardId);
  if (!activeBoard) {
    pickEl.innerHTML = '';
    return;
  }

  const savedItems = S.saved.map(byId).filter(Boolean);
  const headingHtml = `<h2>Add to “${esc(activeBoard.name)}”</h2>`;

  if (savedItems.length === 0) {
    pickEl.innerHTML =
      headingHtml +
      '<p class="sub">Nothing saved yet. Save posts in the Feed or the Stylist first.</p>';
    return;
  }

  const pickerCards = savedItems.map((post) => {
    const isInBoard = activeBoard.ids.includes(post.id);
    const inClass = isInBoard ? 'in' : '';

    return `
      <div class="card pickc ${inClass}" data-p="${esc(post.id)}">
        <img loading="lazy" src="${esc(post.img)}" alt="">
        <div class="meta">
          <h3>${esc(post.title)}</h3>
        </div>
      </div>
    `;
  });

  pickEl.innerHTML = headingHtml + `<div class="grid">${pickerCards.join('')}</div>`;
};

const render = () => {
  renderBoardsList();
  renderSavedPicker();
};

const boardForm = $('#bf');
if (boardForm) {
  boardForm.onsubmit = (event) => {
    event.preventDefault();

    const nameInput = $('#bn');
    const boardName = nameInput ? nameInput.value.trim() : '';
    if (!boardName) {
      return;
    }

    const newBoard = {
      id: Math.random().toString(36).slice(2, 8),
      name: boardName,
      ids: []
    };

    boards.push(newBoard);
    selectedBoardId = newBoard.id;
    saveBoards();
    event.target.reset();
    render();
  };
}

document.addEventListener('click', (event) => {
  const target = event.target;

  const deleteBtn = target.closest('[data-del]');
  if (deleteBtn) {
    const boardIdToDelete = deleteBtn.dataset.del;
    const confirmed = confirm('Delete this board? Your saved posts stay saved.');

    if (confirmed) {
      boards = boards.filter((board) => board.id !== boardIdToDelete);
      if (selectedBoardId === boardIdToDelete) {
        selectedBoardId = boards[0] ? boards[0].id : undefined;
      }
      saveBoards();
      render();
    }
    return;
  }

  const boardCard = target.closest('[data-b]');
  if (boardCard) {
    selectedBoardId = boardCard.dataset.b;
    render();
    return;
  }

  const postCard = target.closest('[data-p]');
  const activeBoard = boards.find((board) => board.id === selectedBoardId);

  if (postCard && activeBoard) {
    const postId = postCard.dataset.p;
    const existingIndex = activeBoard.ids.indexOf(postId);

    if (existingIndex === -1) {
      activeBoard.ids.push(postId);
    } else {
      activeBoard.ids.splice(existingIndex, 1);
    }

    saveBoards();
    render();
  }
});

avatarInit();
render();