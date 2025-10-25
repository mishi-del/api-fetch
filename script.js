const fetchData = async () => {
  try {
    const response = await fetch("https://dummyjson.com/recipes");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  } catch (error) {
    console.error("Error in Data Fetch:", error);
    throw error;
  }
}

const getData = async () => {
  try {
    const result = await fetchData();
    const recipes = result?.recipes;
    
    if (recipes && recipes.length > 0) {
      showRecipes(recipes);
    } else {
      throw new Error("No recipes found");
    }
  } catch (error) {
    console.error("Error in GET Data:", error);
    const recipeContainer = document.getElementById("recipeContainer");
    if (recipeContainer) {
      recipeContainer.innerHTML = `
        <p class="fs-3 text-secondary fw-bolder">Failed to load recipes. Please try again later.</p>
      `;
    }
  }
}

getData();

const showRecipes = (recipes) => {
  const recipeContainer = document.getElementById("recipeContainer");
  
  if (!recipeContainer) {
    console.error("Recipe container not found");
    return;
  }

  if (recipes && recipes.length > 0) {
    recipeContainer.innerHTML = ''; 
    
    recipes.forEach(recipe => {
      const card = document.createElement("div");
      card.className = "card";
      card.style.width = "18rem";
      card.style.margin = "10px";

      card.innerHTML = `
        <img src="${recipe?.image || 'https://via.placeholder.com/286x180?text=No+Image'}" 
             class="card-img-top" alt="${recipe?.name || 'Recipe'}">
        <div class="card-body">
          <h5 class="card-title">${recipe?.name || 'Unknown Recipe'}</h5>
          <p class="card-text">Cuisine: ${recipe?.cuisine || 'Not specified'}</p>
          <p class="card-text">Ratings: ${recipe?.rating || 'N/A'} ⭐</p>
          <p class="card-text">Servings: ${recipe?.servings || 'N/A'}</p>
          <p class="card-text">Prep Time: ${recipe?.prepTimeMinutes || 'N/A'} mins</p>
          
          <a class="btn btn-danger" href="./detail.html?id=${recipe.id}">Recipe Details</a>
        </div>
      `;

      recipeContainer.appendChild(card);
    });
  } else {
    recipeContainer.innerHTML = `
      <p class="fs-3 text-secondary fw-bolder">No recipes found</p>
    `;
  }
}
if (window.location.pathname.includes('detail.html')) {
  const loadRecipeDetail = async () => {
    try {
  
      const urlParams = new URLSearchParams(window.location.search);
      const recipeId = parseInt(urlParams.get('id'));
      
      if (!recipeId) {
        throw new Error("No recipe ID provided");
      }

      const result = await fetchData();
      const recipes = result?.recipes;
      const recipe = recipes.find((r) => r.id === recipeId);
      
      if (!recipe) {
        throw new Error("Recipe not found");
      }

      showRecipeDetails(recipe);
    } catch (error) {
      console.error("Error loading recipe details:", error);
      const detailContainer = document.getElementById("recipeDetailContainer");
      if (detailContainer) {
        detailContainer.innerHTML = `
          <p class="fs-3 text-secondary fw-bolder">Failed to load recipe details.</p>
        `;
      }
    }
  };

  const showRecipeDetails = (recipe) => {
    const detailImg = document.getElementById("detail-img");
    const detailTitle = document.getElementById("detailTitle");
    const detailTimings = document.getElementById("detailTimings");
    const detailIng = document.getElementById("detail-ING");
    const detailIns = document.getElementById("detail-ins");
    const detailCuisine = document.getElementById("detailCuisine");
    const detailRating = document.getElementById("detailRating");
    const detailServings = document.getElementById("detailServings");

    if (detailImg) detailImg.src = recipe.image;
    if (detailTitle) detailTitle.innerText = recipe.name;
    if (detailCuisine) detailCuisine.innerText = recipe.cuisine;
    if (detailRating) detailRating.innerText = recipe.rating;
    if (detailServings) detailServings.innerText = recipe.servings;
    
    if (detailTimings) {
      detailTimings.innerHTML = `
        <p><strong>Prep Time:</strong> ${recipe.prepTimeMinutes} minutes</p>
        <p><strong>Cook Time:</strong> ${recipe.cookTimeMinutes} minutes</p>
        <p><strong>Total Time:</strong> ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} minutes</p>
      `;
    }

    if (detailIng) detailIng.innerHTML = '';
    if (detailIns) detailIns.innerHTML = '';


    if (detailIng && recipe.ingredients) {
      recipe.ingredients.forEach((ingredient) => {
        const li = document.createElement("li");
        li.className = "list-group-item";
        li.innerText = ingredient;
        detailIng.appendChild(li);
      });
    }
    if (detailIns && recipe.instructions) {
      recipe.instructions.forEach((instruction, index) => {
        const li = document.createElement("li");
        li.className = "list-group-item";
        li.innerHTML = `<strong>Step ${index + 1}:</strong> ${instruction}`;
        detailIns.appendChild(li);
      });
    }
  };

  loadRecipeDetail();
}
const setupSearchAndFilter = () => {
  const searchInput = document.getElementById("searchInput");
  const cuisineFilter = document.getElementById("cuisineFilter");
  const difficultyFilter = document.getElementById("difficultyFilter");
  
  if (searchInput) {
    searchInput.addEventListener("input", filterRecipes);
  }
  if (cuisineFilter) {
    cuisineFilter.addEventListener("change", filterRecipes);
  }
  if (difficultyFilter) {
    difficultyFilter.addEventListener("change", filterRecipes);
  }
};

const filterRecipes = async () => {
  try {
    const searchInput = document.getElementById("searchInput");
    const cuisineFilter = document.getElementById("cuisineFilter");
    const difficultyFilter = document.getElementById("difficultyFilter");
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const selectedCuisine = cuisineFilter ? cuisineFilter.value : '';
    const selectedDifficulty = difficultyFilter ? difficultyFilter.value : '';
    
    const result = await fetchData();
    let filteredRecipes = result?.recipes || [];
  
    if (searchTerm) {
      filteredRecipes = filteredRecipes.filter(recipe => 
        recipe.name.toLowerCase().includes(searchTerm) ||
        recipe.cuisine.toLowerCase().includes(searchTerm)
      );
    }
    
    if (selectedCuisine) {
      filteredRecipes = filteredRecipes.filter(recipe => 
        recipe.cuisine === selectedCuisine
      );
    }
    
    if (selectedDifficulty) {
      filteredRecipes = filteredRecipes.filter(recipe => 
        recipe.difficulty === selectedDifficulty
      );
    }
    
    showRecipes(filteredRecipes);
  } catch (error) {
    console.error("Error filtering recipes:", error);
  }
};

document.addEventListener('DOMContentLoaded', function() {
  setupSearchAndFilter();
});