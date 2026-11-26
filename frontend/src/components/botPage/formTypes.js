import PropTypes from "prop-types";

export const formBlock = PropTypes.shape({
  category: PropTypes.oneOf(["Bubble", "Input"]).isRequired,
  type: PropTypes.string.isRequired,
  value: PropTypes.string,
});

export const editableForm = PropTypes.shape({
  botName: PropTypes.string,
  botArr: PropTypes.arrayOf(formBlock.isRequired).isRequired,
});
