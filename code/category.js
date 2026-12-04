/**
 * The spending categories a receipt can belong to.
 * Ported from the Project 1 Category enum.
 *
 * AI assistance: drafted with Cursor (Claude); reviewed by Bernard Bawak.
 */

/**
 * One spending category with a name and a display name.
 */
class Category {
  /**
   * @param {string} name        the constant name, for example "SUPPLIES"
   * @param {string} displayName the text shown to the user, for example "Supplies"
   */
  constructor(name, displayName) {
    this.name = name;
    this.displayName = displayName;
    Object.freeze(this);
  }

  /**
   * @returns {string} the display name of this category
   */
  toString() {
    return this.displayName;
  }

  /**
   * @returns {Category[]} every category, in the order they are shown
   */
  static values() {
    return [
      Category.SUPPLIES,
      Category.MEALS,
      Category.TRAVEL,
      Category.UTILITIES,
      Category.EQUIPMENT,
      Category.OTHER
    ];
  }
}

Category.SUPPLIES = new Category('SUPPLIES', 'Supplies');
Category.MEALS = new Category('MEALS', 'Meals');
Category.TRAVEL = new Category('TRAVEL', 'Travel');
Category.UTILITIES = new Category('UTILITIES', 'Utilities');
Category.EQUIPMENT = new Category('EQUIPMENT', 'Equipment');
Category.OTHER = new Category('OTHER', 'Other');

module.exports = Category;
