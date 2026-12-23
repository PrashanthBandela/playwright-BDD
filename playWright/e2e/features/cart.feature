@cart
Feature: Guest cart and subscriptions
  Background:
    Given a visitor opens Automation Exercise

  @tc10
  Scenario: TC10 Subscription on home page
    Then the visitor can subscribe to updates

  @tc11
  Scenario: TC11 Subscription on cart page
    When the visitor opens the cart
    Then the visitor can subscribe to updates

  @tc12
  Scenario: TC12 Add products to cart
    When the visitor opens the products page
    And the visitor adds two products to the cart
    Then the cart shows both products with correct prices and totals

  @tc13
  Scenario: TC13 Product quantity in cart
    When the visitor opens the products page
    And the visitor opens the first product
    Then adding quantity 4 gives the correct cart quantity and total

  @tc17
  Scenario: TC17 Remove product from cart
    When the visitor adds a product and opens the cart
    Then removing the product leaves an empty cart

  @tc20
  Scenario: TC20 Search products and retain cart after login
    Given the visitor registers a disposable account
    And the visitor logs out
    When the visitor opens the products page
    And searching for "top" returns matching products
    And the visitor adds all search results to the cart
    And the visitor logs in with the registered credentials
    And the visitor opens the cart
    Then the searched products remain in the cart

  @tc22
  Scenario: TC22 Add recommended item
    Then a recommended product can be added to the cart
