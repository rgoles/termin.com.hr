import React from 'react';

// Define props interface
interface HomeProps {
  // Add any props you need here
  title?: string;
  subtitle?: string;
}

// Use default export with function declaration syntax
export default function Home(props: HomeProps): React.ReactElement {
    const { title = 'Welcome to Termin.com.hr', subtitle = 'This is your React-powered home page' } = props;

    return (
        <div className="home-container ">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          <button className="btn btn-soft btn-error">Warning</button>

          {/* Add your React components and content here */}
        </div>
    );
}
