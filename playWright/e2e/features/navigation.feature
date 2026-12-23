@navigation
Feature: Site navigation and contact
  Background:
    Given a visitor opens Automation Exercise

  @tc06
  Scenario: TC06 Contact us form
    Then the visitor can submit a contact form with an attachment

  @tc07
  Scenario: TC07 Test cases page
    Then the visitor can open the test cases page

  @tc25
  Scenario: TC25 Scroll up using arrow
    When the visitor scrolls to the subscription section
    Then the scroll-up arrow returns to the top

  @tc26
  Scenario: TC26 Scroll up without arrow
    When the visitor scrolls to the subscription section
    Then scrolling without the arrow returns to the top
