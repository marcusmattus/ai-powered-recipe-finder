document.getElementById('ingredientForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ingredients = document.getElementById('ingredients').value;
  const resultsEl = document.getElementById('results');
  resultsEl.innerHTML = '<p>Searching for recipes...</p>';
  try {
    const response = await fetch(`/api/recipes?ingredients=${encodeURIComponent(ingredients)}`);
    const data = await response.json();
    if (data.recipes && data.recipes.length) {
      const html = [
        `<h2>Recipes found:</h2>`,
        '<ul>',
        ...data.recipes.map(r => `<li><strong>${r.title}</strong><br>Ingredients: ${r.ingredients.join(', ')}<br>Instructions: ${r.instructions}</li>`),
        '</ul>'
      ].join('');
      resultsEl.innerHTML = html;
    } else {
      resultsEl.innerHTML = '<p>No recipes found.</p>';
    }
  } catch (err) {
    console.error(err);
    resultsEl.innerHTML = '<p>There was an error fetching recipes.</p>';
  }
});