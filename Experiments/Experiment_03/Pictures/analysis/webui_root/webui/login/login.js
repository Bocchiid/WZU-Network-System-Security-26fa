/**
 Description: Login JS
 June 2014, 2017
 Copyright (c) 2014, 2017-2018 by Cisco Systems, Inc.
 All rights reserved.
 */

(function() {
	var i18nTranslations = null;
	var localVal = "en";
	function getLocalizedValue(key, defaultValue) {
		var i18nValue = i18nTranslations[key];
		if (i18nValue !== undefined && i18nValue !== null && i18nValue !== "" && i18nValue !== key) {
			return i18nValue;
		} else {
			return (defaultValue || key);
		}
	}
	var supportedLocaleMap = {
		'en-US' : 'en',
		'en' : 'en',
		'ja_JP' : 'ja',
		'ja' : 'ja'
	};
	window.onload = function() {
		var langElements = document.getElementsByClassName("langLinkCSS");
		var languageOptions = function() {
			if(this.getAttribute("class").indexOf("isSelected")==-1){
				window.localStorage.preferredLanguage = this.getAttribute("langValue");
				localVal = this.getAttribute("langValue");
				document.getElementById("authmsg").innerHTML = "";
				loadLocalizedBundle();
				for (var i = 0; i < langElements.length; i++) {
				langElements[i].classList.remove("isSelected");
				}
				this.className += ' isSelected';
			}
		};
		var pre = document.getElementsByTagName("pre");
		var title_h1=document.getElementById("bannerHead");
		var show_banner_elem=document.getElementById("show_banner_text");
		var clickShow = function() {
			var content = pre[0];
			if(show_banner_elem.getAttribute("class").indexOf("More")>-1){
				show_banner_elem.innerHTML = getLocalizedValue("login_show_less", "Show less");
				content.style.maxHeight="none";
				show_banner_elem.classList.remove("More");
				show_banner_elem.className="Less";
				title_h1.style.maxHeight="none";
			} else {
				show_banner_elem.innerHTML = getLocalizedValue("login_show_more", "Show more");
				content.style.maxHeight="100px";
				show_banner_elem.classList.remove("Less");
				show_banner_elem.className="More";
				title_h1.style.maxHeight="120px";
			}
		};
		show_banner_elem.addEventListener('click', clickShow, false);
		var focusCall = function() {
			if(show_banner_elem.getAttribute("class").indexOf("More")==-1){
				clickShow();
			}
		};
		document.getElementById("username").addEventListener('focus', focusCall, false);
		document.getElementById("username").focus();

		// The below events need to remove when our system starts supporting other than English.
		var blurCall = function(){
			var rgx = /[^\x00-\x7F]+/;
			if (rgx.test(this.value)) {
				this.value = "";
				alert(getLocalizedValue("allowed_chars_message","Input allowed in English only (ASCII characters)"));
			}
		};
		document.getElementById("username").addEventListener('blur', blurCall, false);
		document.getElementById("password").addEventListener('blur', blurCall, false);

		var itr;
		if (navigator.languages && navigator.languages.length) {
			for ( itr = 0; itr < navigator.languages.length; itr++) {
				localVal = supportedLocaleMap[navigator.languages[itr]];
				if (localVal) {
					break;
				}
			}
		} else {
			localVal = supportedLocaleMap[navigator.browserLanguage || navigator.language];
		}
		if (window.localStorage.preferredLanguage !== undefined && supportedLocaleMap[window.localStorage.preferredLanguage] !== undefined) {
			localVal = window.localStorage.preferredLanguage;
		}
		for (var i = 0; i < langElements.length; i++) {
			langElements[i].addEventListener('click', languageOptions, false);
			if(langElements[i].getAttribute("langValue")==localVal){
				langElements[i].className += ' isSelected';
			}
		}
		function loadLocalizedBundle() {
			var xobj;
			if (window.XMLHttpRequest) {
				xobj = new XMLHttpRequest();
			} else {
				xobj = new ActiveXObject("Microsoft.XMLHTTP");

			}
		
			xobj.open('GET', '/webui/login/nls/ApplicationProperties-' + localVal + '.json', false);
			xobj.onreadystatechange = function() {
				if (this.readyState == 4 && this.status == 200) {
					i18nTranslations = JSON.parse(xobj.responseText);
				}
			};
			xobj.send(null);
			document.getElementById("username").setAttribute("placeholder", getLocalizedValue("common_username", "Username"));
			document.getElementById("password").setAttribute("placeholder", getLocalizedValue("common_password", "Password"));
			document.getElementById("companylogo").setAttribute("alt", getLocalizedValue("common_logo", "logo"));
			document.getElementById("copyrightmsg2").innerHTML = getLocalizedValue("login_copyright_msg", "Copyright Message");
			document.getElementById("login").setAttribute("value", getLocalizedValue("login_login_now", "LOGIN NOW"));
			document.getElementById("LoginTitle").innerHTML=getLocalizedValue("login_login", "Login");
			document.getElementById("plang").innerHTML = getLocalizedValue("login_preferred_lang", "Language")+":";
			document.getElementById("companylogo").innerHTML = getLocalizedValue("common_logo", "logo");
			document.getElementById("loginTitle").innerHTML = getLocalizedValue("threatdefense_cisco", "Cisco") + " " + getLocalizedValue("troubleshooting_webui", "Webui") +" - " + getLocalizedValue("login_login", "Login");
			var authBanner = document.getElementById("authmsg").innerHTML;
			if (authBanner.indexOf("Logged out") != -1) {
				document.getElementById("authmsg").innerHTML = getLocalizedValue("logout_logged_out_sucessfully", "Logged out successfully.");
			}
			if (authBanner.indexOf("Wrong Credentials") != -1) {
				document.getElementById("authmsg").innerHTML = getLocalizedValue("login_wrong_credentials", "Wrong Credentials. Please Login again.");
			}
			if (pre.length > 0 && (pre[0].scrollHeight > pre[0].offsetHeight)){
				show_banner_elem.style.display="inline-block";
				title_h1.style.maxHeight="120px";
				show_banner_elem.innerHTML=getLocalizedValue("login_show_more", "Show more");
			}else{
				show_banner_elem.style.display="none";
				title_h1.style.maxHeight="none";
			}
		}
		loadLocalizedBundle();
	}
	if (window.location.href.indexOf("webui/") === -1) {
		window.location.href = "webui/";
	}
	document.getElementById("myloginform").onsubmit = function() {
		return loadXMLDoc()
	};
	function loadXMLDoc() {
		if (document.getElementById("username").value == "" || document.getElementById("password") == "") {
			document.getElementsByTagName("h1")[0].innerHTML = getLocalizedValue("login_empty_username_or_password", "Empty Username and/or Password not allowed.");
			return false;
		}
		if (document.getElementById("username").value.indexOf(":") != -1) {
			document.getElementsByTagName("h1")[0].innerHTML = getLocalizedValue("login_username_should_not_contain_colon", "Username should not contain ':' character");
			return false;
		}
		var xmlhttp;
		var usrname;
		var passwd;
		var base64enc;
		// code for IE7+, Firefox, Chrome, Opera, Safari
		if (window.XMLHttpRequest) {
			xmlhttp = new XMLHttpRequest();
		} else {
			// code for IE6, IE5
			xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
		}
		xmlhttp.onreadystatechange = function() {
			if (xmlhttp.readyState == 4){
				if(xmlhttp.status == 200){
					if (xmlhttp.responseText.indexOf("Wrong") === -1) {
						var secureStr = "";
						if (location.protocol.indexOf("https") >= 0) {
							secureStr = ";secure"; //set SecureFlag to a cookie if HTTPS is the transport
						}
						document.cookie = "polaris-username=" + usrname + secureStr;
						document.write(xmlhttp.responseText);
						document.close();
						location.pathname = "/webui/";
						return;
					}
					if (location.protocol.indexOf("https") >= 0 && (navigator.appVersion.indexOf("Trident") > 0 || navigator.appName.indexOf("Internet Explorer") > 0)) {
						location.href = "unauthpage.html";
						return;
					} else {
						document.write(xmlhttp.responseText);
						document.close();
					}
				}
				else {
					document.write(xmlhttp.responseText);
					document.close();
				}
			}
		}
		usrname = document.getElementById("username").value;
		passwd = document.getElementById("password").value;
		base64enc = "Basic " + btoa(usrname + ":" + passwd);
		xmlhttp.open("GET", "/webui/index.html", true);
		xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
		xmlhttp.setRequestHeader("Authorization", base64enc);
		xmlhttp.send();
		return false;
	}

})();

