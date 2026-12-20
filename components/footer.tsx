import { FaGithub } from "react-icons/fa";

const Footer = () => {
    return (
        <div className="flex items-center justify-center gap-2 border-t border-gray-200 pt-4 mt-auto mx-4">
            <a
                href="https://github.com/jay-karia/fare-fly"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors duration-200 text-md"
            >
                <FaGithub />
                <span className="ml-1">GitHub</span>
            </a>
        </div>
    );
};

export default Footer;
