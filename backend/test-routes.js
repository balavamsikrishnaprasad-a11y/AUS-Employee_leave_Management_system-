const employeeRoutes = require('./routes/employeeRoutes');

console.log("Dumping registered routes in employeeRoutes:");
employeeRoutes.stack.forEach(layer => {
    if (layer.route) {
        console.log(`Path: ${layer.route.path}, Methods: ${JSON.stringify(layer.route.methods)}`);
    }
});
