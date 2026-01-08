import axios from 'axios';

const BASE_URL = 'https://openlibrary.org';

const openLibraryService = {
    /**
     * Get recent changes filtered by 'add-book' to simulate "recently added books"
     * Since the API returns changesets, we then fetch the work details if needed, 
     * but for the initial list we can use the search API sorted by new if available 
     * or a general search.
     */
    getRecentBooks: async (limit = 50) => {
        try {
            // Using search API with sort=new is more reliable for "recently added/published"
            const response = await axios.get(`${BASE_URL}/search.json`, {
                params: {
                    q: 'language:spa', // Evita q: '*' que causa 422 y devuelve libros en español
                    sort: 'new',
                    limit: limit,
                    fields: 'key,title,subtitle,author_name,cover_i,first_publish_year,language,number_of_pages_median'
                }
            });
            return response.data.docs;
        } catch (error) {
            console.error('Error fetching recent books:', error);
            throw error;
        }
    },

    /**
     * Search books by title or author
     */
    searchBooks: async (query, page = 1, limit = 10) => {
        try {
            const response = await axios.get(`${BASE_URL}/search.json`, {
                params: {
                    q: query,
                    page: page,
                    limit: limit,
                    fields: 'key,title,subtitle,author_name,cover_i,first_publish_year,language,number_of_pages_median'
                }
            });
            return {
                docs: response.data.docs,
                numFound: response.data.num_found
            };
        } catch (error) {
            console.error('Error searching books:', error);
            throw error;
        }
    }
};

export default openLibraryService;
