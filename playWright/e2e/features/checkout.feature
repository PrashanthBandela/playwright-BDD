@checkout
Feature: Simulated orders and invoices
  Background:
    Given a visitor opens Automation Exercise

  @tc14
  Scenario: TC14 Place order registering during checkout
    When the visitor adds a product and opens the cart
    And the visitor proceeds to checkout
    And the visitor registers from checkout
    Then a simulated payment confirms the order

  @tc15
  Scenario: TC15 Place order registering before checkout
    Given the visitor registers a disposable account
    When the visitor adds a product and opens the cart
    And the visitor proceeds to checkout
    Then a simulated payment confirms the order

  @tc16
  Scenario: TC16 Place order logging in before checkout
    Given the visitor registers a disposable account
    And the visitor logs out
    And the visitor logs in with the registered credentials
    When the visitor adds a product and opens the cart
    And the visitor proceeds to checkout
    Then a simulated payment confirms the order

  @tc23
  Scenario: TC23 Address details at checkout
    Given the visitor registers a disposable account
    When the visitor adds a product and opens the cart
    And the visitor proceeds to checkout
    Then delivery and billing match the registered address

  @tc24
  Scenario: TC24 Download invoice after purchase
    When the visitor adds a product and opens the cart
    And the visitor proceeds to checkout
    And the visitor registers from checkout
    And a simulated payment confirms the order
    Then the invoice can be downloaded and read
