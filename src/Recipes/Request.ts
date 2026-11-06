export async function load() {
    const response = await fetch('../Recipes/recipe-template.php?action=load');
    return response.json();
}