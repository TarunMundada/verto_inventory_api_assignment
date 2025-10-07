// TPlaceholder Function
async function decreaseStock(productId, quantity) {
    const product = { stock: 20 }; // Simulate fetching from DB
    if (product.stock < quantity) {
        throw new Error('Insufficient stock available.');
    }
    product.stock -= quantity;
    return product;
}

describe('Inventory Stock Logic', () => {

    test('should decrease stock when sufficient quantity is available', async () => {
        const updatedProduct = await decreaseStock(1, 5);
        expect(updatedProduct.stock).toBe(15);
    });

    test('should throw an error when trying to decrease more stock than available', async () => {
        await expect(decreaseStock(1, 25)).rejects.toThrow('Insufficient stock available.');
    });

    test('should decrease stock to zero when exact quantity is removed', async () => {
        const updatedProduct = await decreaseStock(1, 20);
        expect(updatedProduct.stock).toBe(0);
    });
});