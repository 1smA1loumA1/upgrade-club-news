/*
 * ELITE CLUB - FST FES Website JavaScript
 * 
 * CONFIGURATION:
 * 1. Set FORM_WEBHOOK_URL below if you want form submissions sent to a webhook endpoint
 *    Example: FORM_WEBHOOK_URL = 'https://your-webhook-url.com/submit'
 *    Leave empty ('') to skip webhook submission
 * 
 * 2. Update INSTAGRAM_USERNAME and WHATSAPP_NUMBER if different from placeholders
 * 
 * INSTAGRAM DM LIMITATION:
 * Instagram does not provide a public API to pre-fill direct messages via URL.
 * When users submit the form, this script will:
 * - Validate all required fields
 * - Copy the formatted application message to clipboard automatically
 * - Open the club's Instagram profile in a new tab
 * - Display instructions for the user to paste and send the message
 * - Optionally provide a WhatsApp backup link for immediate sending
 */

// ===== CONFIGURATION =====
const FORM_WEBHOOK_URL = ''; // Set your webhook URL here, or leave empty
const INSTAGRAM_USERNAME = 'club_les_elites'; // Update with actual Instagram username
const WHATSAPP_NUMBER = '+212XXXXXXXXX'; // Update with actual WhatsApp number (format: +212XXXXXXXXX)

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Page navigation
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and pages
            navLinks.forEach(l => l.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show the corresponding page
            const pageId = this.getAttribute('data-page');
            document.getElementById(pageId).classList.add('active');
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    
    // Form submission
    const form = document.getElementById('membershipForm');
    const successMessage = document.getElementById('successMessage');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Reset error messages
            const errorMessages = document.querySelectorAll('.error-message');
            errorMessages.forEach(msg => {
                msg.style.display = 'none';
            });
            
            let isValid = true;
            
            // Validate required fields
            const requiredFields = form.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                if (field.type === 'radio') {
                    // Handle radio buttons separately
                    return;
                }
                if (!field.value.trim()) {
                    isValid = false;
                    const errorId = field.id + 'Error';
                    const errorElement = document.getElementById(errorId);
                    if (errorElement) {
                        errorElement.style.display = 'block';
                    }
                }
            });
            
            // Validate email format
            const emailField = document.getElementById('email');
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailField.value && !emailRegex.test(emailField.value)) {
                isValid = false;
                document.getElementById('emailError').textContent = 'Please enter a valid email address';
                document.getElementById('emailError').style.display = 'block';
            }
            
            // Validate at least one education level is selected
            const educationLevelSelected = document.querySelector('input[name="educationLevel"]:checked');
            if (!educationLevelSelected) {
                isValid = false;
                document.getElementById('educationLevelError').style.display = 'block';
            }
            
            if (isValid) {
                // Show loading state
                const submitBtn = form.querySelector('.submit-btn');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Processing...';
                submitBtn.disabled = true;
                
                // Prepare form data
                const formData = new FormData(form);
                const data = {};
                for (const [key, value] of formData.entries()) {
                    data[key] = value;
                }
                
                // Add timestamp
                data.timestamp = new Date().toISOString();
                
                // Format the message for Instagram/WhatsApp
                const message = `🎯 *NEW MEMBERSHIP APPLICATION* 🎯\n\n` +
                               `👤 *Full Name:* ${data.fullName}\n` +
                               `📞 *Phone:* ${data.phone}\n` +
                               `📧 *Email:* ${data.email}\n` +
                               `🏫 *Institution:* ${data.institution}\n` +
                               `🎓 *Education Level:* ${data.educationLevel}\n\n` +
                               `💭 *Expectations:*\n${data.expectations}\n\n` +
                               `⭐ *Added Value:*\n${data.addedValue}\n\n` +
                               `_Submitted via ELITE CLUB Website_\n` +
                               `_${new Date().toLocaleString()}_`;
                
                // Send to webhook if configured
                if (FORM_WEBHOOK_URL) {
                    try {
                        const response = await fetch(FORM_WEBHOOK_URL, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify(data)
                        });
                        
                        if (!response.ok) {
                            console.warn('Webhook submission failed:', response.status);
                        } else {
                            console.log('Form data sent to webhook successfully');
                        }
                    } catch (error) {
                        console.warn('Webhook submission error:', error);
                        // Continue anyway - webhook is optional
                    }
                }
                
                // Copy message to clipboard
                let clipboardSuccess = false;
                try {
                    await copyToClipboard(message);
                    clipboardSuccess = true;
                    console.log('Application copied to clipboard');
                } catch (err) {
                    console.warn('Could not copy to clipboard:', err);
                }
                
                // Create Instagram and WhatsApp URLs
                const instagramUrl = `https://www.instagram.com/${INSTAGRAM_USERNAME}`;
                const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER.replace(/[^0-9+]/g, '')}?text=${encodeURIComponent(message)}`;
                
                // Open Instagram in a new tab
                window.open(instagramUrl, '_blank', 'noopener,noreferrer');
                
                // Show success message with instructions
                successMessage.innerHTML = `
                    <h4>✅ Application Ready to Send!</h4>
                    ${clipboardSuccess ? '<p><strong>✓ Message copied to clipboard</strong></p>' : ''}
                    <p>Instagram has been opened in a new tab.</p>
                    
                    <div class="instagram-instructions">
                        <p><strong>Next Steps:</strong></p>
                        <ol>
                            <li>Go to the Instagram tab that just opened</li>
                            <li>Click the "Message" button on @${INSTAGRAM_USERNAME}</li>
                            <li>Paste your application (Ctrl+V or Cmd+V) and send</li>
                        </ol>
                    </div>
                    
                    <div class="action-buttons">
                        <a href="${instagramUrl}" target="_blank" rel="noopener" class="action-btn instagram-btn">
                            Open Instagram Again
                        </a>
                        <a href="${whatsappUrl}" target="_blank" rel="noopener" class="action-btn whatsapp-btn">
                            Send via WhatsApp
                        </a>
                    </div>
                    
                    <p style="margin-top: 15px; font-size: 0.9rem;">
                        <strong>Alternative:</strong> Click "Send via WhatsApp" to send your application immediately through WhatsApp.
                    </p>
                `;
                successMessage.style.display = 'block';
                
                // Scroll to success message
                successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Reset form after delay
                setTimeout(() => {
                    form.reset();
                    
                    // Reset button state
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    
                    // Hide success message after 30 seconds
                    setTimeout(() => {
                        successMessage.style.display = 'none';
                    }, 30000);
                }, 2000);
            }
        });
        
        // Clear form button
        form.addEventListener('reset', function() {
            // Hide all error messages
            const errorMessages = document.querySelectorAll('.error-message');
            errorMessages.forEach(msg => {
                msg.style.display = 'none';
            });
            
            // Hide success message
            if (successMessage) {
                successMessage.style.display = 'none';
            }
        });
    }
    
    // Event card animation
    const eventCards = document.querySelectorAll('.event-card, .event-item');
    
    eventCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
            this.style.boxShadow = '0 15px 30px rgba(198, 40, 40, 0.3)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.2)';
        });
    });
    
    // Logo glow effect
    const logoCircle = document.querySelector('.logo-circle');
    
    if (logoCircle) {
        logoCircle.addEventListener('mouseenter', function() {
            this.style.boxShadow = '0 0 40px rgba(198, 40, 40, 0.8)';
        });
        
        logoCircle.addEventListener('mouseleave', function() {
            this.style.boxShadow = '0 0 30px rgba(198, 40, 40, 0.5)';
        });
    }
});

/**
 * Copy text to clipboard
 * Uses modern Clipboard API with fallback for older browsers
 */
function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    } else {
        // Fallback for older browsers
        return new Promise((resolve, reject) => {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            try {
                const successful = document.execCommand('copy');
                textArea.remove();
                if (successful) {
                    resolve();
                } else {
                    reject(new Error('Copy command failed'));
                }
            } catch (err) {
                textArea.remove();
                reject(err);
            }
        });
    }
}