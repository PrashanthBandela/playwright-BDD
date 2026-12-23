@products
Feature: Product discovery
  Background:
    Given a visitor opens Automation Exercise

  @tc08
  Scenario: TC08 Products and product details
    When the visitor opens the products page
    Then the first product shows its full details

  @tc09
  Scenario: TC09 Search product
    When the visitor opens the products page
    Then searching for "top" returns matching products

  @tc18
  Scenario: TC18 Category products
    Then the visitor can browse women and men categories

  @tc19
  Scenario: TC19 Brand products
    When the visitor opens the products page
    Then the visitor can browse Polo and Biba brands

  @tc21
  Scenario: TC21 Add review
    When the visitor opens the products page
    And the visitor opens the first product
    Then a product review can be submitted
