//********************Authentication Middleware**************************/
//mock api key
const SECRET_API_KEY = "secret-api-key";

//to restrict who can make POST requests to only users you have designated as authenticated
const isAuthenticated = (request, response, next) => {
    const apiKey = request.headers['authorization']; //check 'authorization' header

    if (apiKey && apiKey === `Bearer ${SECRET_API_KEY}`)
        next(); //if the key is valid, proceed to the route handler
    else
        response.status(401).json({ message: 'Unauthorized. A valid API key is required.' });
};

module.exports = isAuthenticated;